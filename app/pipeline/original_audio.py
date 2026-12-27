"""Speech-to-text hears the caller's original sound; voice detection hears the cleaned sound.

Noise suppression (denoise.py) and the voice gate (voice_gate.py) decide WHEN the caller speaks:
without them, traffic and other people start turns and cut the agent off. But they also distort
speech a little, and Whisper, which was trained on noisy audio, understands the original better.

ExotelAudioInput puts the original samples of every cleaned frame in frame.userdata[ORIGINAL].
SplitVAD wraps the voice detection used for speech-to-text: it detects on the cleaned frames, and
when a turn ends it hands over the same stretch of the original instead. If that stretch is not
known exactly, the cleaned audio is used: a caller's words are never lost over this.
"""

from __future__ import annotations

from collections import deque
from collections.abc import AsyncIterator
from typing import Any

import structlog
from livekit import rtc
from livekit.agents import vad as lk_vad

log = structlog.get_logger(__name__)

ORIGINAL = "original_pcm"
KEEP_SECONDS = 70  # more than the longest turn the voice detection buffers (60 s)


class _Epoch:
    """The original audio since the last flush; the detector counts its samples from there."""

    def __init__(self) -> None:
        self.pcm = bytearray()
        self.dropped = 0  # samples removed from the front (older than KEEP_SECONDS)

    @property
    def samples(self) -> int:
        return self.dropped + len(self.pcm) // 2

    def add(self, pcm: bytes, rate: int) -> None:
        self.pcm += pcm
        extra = len(self.pcm) // 2 - KEEP_SECONDS * rate
        if extra > rate:  # in steps of a second, not on every frame
            del self.pcm[: extra * 2]
            self.dropped += extra

    def cut(self, end: int, count: int) -> bytes | None:
        """`count` samples up to sample number `end`, or None when they are not all here."""
        start = end - count - self.dropped
        if count <= 0 or start < 0 or end > self.samples:
            return None
        return bytes(self.pcm[start * 2 : (start + count) * 2])


class _SplitStream:
    """The part of a VADStream that LiveKit's StreamAdapter uses, around the real one."""

    def __init__(self, inner: lk_vad.VADStream, rate: int, max_seconds: float) -> None:
        self._inner = inner
        self._rate = rate
        self._max_samples = int(max_seconds * rate)
        self._epochs: deque[_Epoch] = deque([_Epoch()])
        self._last_index = 0

    def push_frame(self, frame: rtc.AudioFrame) -> None:
        data = bytes(frame.data)
        original = frame.userdata.get(ORIGINAL)
        # LiveKit replaces frames with silence while the caller must not be heard: no original.
        if not isinstance(original, bytes) or len(original) != len(data):
            original = data
        self._epochs[-1].add(original, self._rate)
        self._inner.push_frame(frame)

    def flush(self) -> None:
        self._epochs.append(_Epoch())
        self._inner.flush()

    def end_input(self) -> None:
        self._inner.end_input()

    async def aclose(self) -> None:
        await self._inner.aclose()

    def __aiter__(self) -> AsyncIterator[lk_vad.VADEvent]:
        return self

    async def __anext__(self) -> lk_vad.VADEvent:
        event = await self._inner.__anext__()
        if event.type == lk_vad.VADEventType.INFERENCE_DONE:
            self._follow(event.samples_index)
        elif event.type == lk_vad.VADEventType.END_OF_SPEECH:
            event.frames = self._original(event)
        return event

    def _follow(self, index: int) -> None:
        """The detector starts counting again after a flush: move on to that epoch. An epoch too
        short for one detection step never shows up in the events and is skipped."""
        if index <= self._last_index or self._epochs[0].samples < index:
            if len(self._epochs) > 1:
                self._epochs.popleft()
            while len(self._epochs) > 1 and self._epochs[0].samples < index:
                self._epochs.popleft()
        self._last_index = index

    def _original(self, event: lk_vad.VADEvent) -> list[rtc.AudioFrame]:
        count = sum(f.samples_per_channel for f in event.frames)
        pcm = None
        if count < self._max_samples and all(f.sample_rate == self._rate for f in event.frames):
            pcm = self._epochs[0].cut(event.samples_index, count)
        if pcm is None:
            log.warning("original_audio_unavailable", samples=count)
            return event.frames
        return [
            rtc.AudioFrame(
                data=pcm, sample_rate=self._rate, num_channels=1, samples_per_channel=count
            )
        ]


class SplitVAD(lk_vad.VAD):
    """Detects on the cleaned audio, returns the original audio of each turn. The detector must
    run at the rate of the frames (no resampling): its sample count is used to find the turn."""

    def __init__(self, inner: lk_vad.VAD, rate: int, max_seconds: float = 60.0) -> None:
        super().__init__(capabilities=inner.capabilities)
        self._inner = inner
        self._rate = rate
        self._max_seconds = max_seconds

    def stream(self) -> Any:
        return _SplitStream(self._inner.stream(), self._rate, self._max_seconds)
