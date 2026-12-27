"""Speech-to-text gets the original sound of exactly the stretch the voice detection found in the
cleaned sound, also after a flush, and the cleaned sound whenever that stretch is not known."""

import asyncio
from typing import Any

import numpy as np
import pytest
from livekit import rtc
from livekit.agents import vad as lk_vad
from livekit.plugins import silero

from app.pipeline.exotel_io import ExotelAudioInput
from app.pipeline.original_audio import ORIGINAL, SplitVAD
from app.pipeline.voice_gate import VoiceGate

RATE = 8_000
STEP = 256
END, STEP_DONE = lk_vad.VADEventType.END_OF_SPEECH, lk_vad.VADEventType.INFERENCE_DONE


def frame(values: np.ndarray, original: bytes | None) -> rtc.AudioFrame:
    data = values.astype(np.int16).tobytes()
    meta = {ORIGINAL: original} if original is not None else None
    return rtc.AudioFrame(data, RATE, 1, len(values), userdata=meta)


class FakeStream:
    """A detector that ends a turn of the last `turn` samples after every `every` samples."""

    def __init__(self, every: int, turn: int) -> None:
        self.every, self.turn = every, turn
        self.events: asyncio.Queue[lk_vad.VADEvent] = asyncio.Queue()
        self.flush()

    def flush(self) -> None:
        self.heard, self.seen = np.zeros(0, np.int16), 0

    def push_frame(self, f: rtc.AudioFrame) -> None:
        self.heard = np.concatenate([self.heard, np.frombuffer(f.data, np.int16)])
        while len(self.heard) - self.seen >= STEP:
            self.seen += STEP
            self._emit(STEP_DONE, [])
            if self.seen % self.every == 0:
                cut = self.heard[self.seen - self.turn : self.seen]
                self._emit(END, [frame(cut, None)])

    def _emit(self, kind: lk_vad.VADEventType, frames: list[rtc.AudioFrame]) -> None:
        self.events.put_nowait(lk_vad.VADEvent(kind, self.seen, 0.0, 0.0, 0.0, frames=frames))

    async def __anext__(self) -> lk_vad.VADEvent:
        if self.events.empty():
            raise StopAsyncIteration
        return self.events.get_nowait()


class FakeVAD(lk_vad.VAD):
    def __init__(self, every: int = 1024, turn: int = 700) -> None:
        super().__init__(capabilities=lk_vad.VADCapabilities(update_interval=0.03))
        self.inner = FakeStream(every, turn)

    def stream(self) -> Any:
        return self.inner


async def turns(stream: Any) -> list[np.ndarray]:
    return [np.frombuffer(e.frames[0].data, np.int16) async for e in stream if e.type == END]


def feed(stream: Any, start: int, count: int, *, original: bool = True) -> None:
    """Cleaned samples are n, original samples are -n: easy to tell apart and to locate."""
    for i in range(start, start + count, 160):
        n = np.arange(i, min(i + 160, start + count))
        stream.push_frame(frame(n, (-n).astype(np.int16).tobytes() if original else None))


async def test_a_turn_is_the_same_stretch_of_the_original() -> None:
    stream = SplitVAD(FakeVAD(), RATE).stream()
    feed(stream, 0, 2048)
    first, second = await turns(stream)
    assert np.array_equal(first, -np.arange(1024 - 700, 1024))
    assert np.array_equal(second, -np.arange(2048 - 700, 2048))


@pytest.mark.parametrize("leftover", [0, 100, 256, 900])
async def test_flushes_keep_the_two_in_step(leftover: int) -> None:
    stream = SplitVAD(FakeVAD(), RATE).stream()
    feed(stream, 0, 1024)
    stream.flush()
    feed(stream, 5000, leftover)  # may be too short for even one detection step
    stream.flush()
    feed(stream, 9000, 1024)
    got = await turns(stream)
    assert np.array_equal(got[0], -np.arange(1024 - 700, 1024))
    assert np.array_equal(got[-1], -np.arange(9000 + 1024 - 700, 9000 + 1024))


async def test_the_cleaned_audio_is_the_fallback() -> None:
    stream = SplitVAD(FakeVAD(), RATE).stream()
    feed(stream, 0, 1024, original=False)  # e.g. silence put in by LiveKit
    assert np.array_equal((await turns(stream))[0], np.arange(1024 - 700, 1024))
    stream = SplitVAD(FakeVAD(), RATE, max_seconds=700 / RATE).stream()  # the buffer was full
    feed(stream, 0, 1024)
    assert np.array_equal((await turns(stream))[0], np.arange(1024 - 700, 1024))


async def test_the_input_carries_the_original_sample_for_sample() -> None:
    class Late:  # a filter that lags and changes the sound, like RNNoise
        load = peak = 0.0
        held = b""

        def push(self, pcm: bytes) -> bytes:
            self.held += pcm
            n = max(0, len(self.held) - 200)
            out, self.held = self.held[:n], self.held[n:]
            return bytes(len(out))

        def close(self) -> None: ...

    phone = ExotelAudioInput(Late(), VoiceGate(RATE))  # type: ignore[arg-type]
    sent = np.arange(1, 1601, dtype=np.int16).tobytes()
    for i in range(0, len(sent), 333):  # odd sizes: half samples are carried over
        phone.push(sent[i : i + 333])
    phone.close()
    originals = b"".join([f.userdata[ORIGINAL] async for f in phone])
    assert originals == sent[: len(originals)] and len(originals) == len(sent) - 200


async def test_with_the_real_voice_detection() -> None:
    """Silero's own sample count and buffer: every turn is found, none falls back."""
    rng = np.random.default_rng(1)
    t = np.arange(RATE * 2) / RATE
    buzz = sum(np.sin(2 * np.pi * 140 * k * t) / k for k in range(1, 20))
    voice = buzz * (0.6 + 0.4 * np.sin(2 * np.pi * 4 * t)) * 5000 + rng.normal(0, 50, len(t))
    clean = np.concatenate([np.zeros(RATE), voice, np.zeros(RATE)]).astype(np.int16)
    # Very sensitive, so that a synthetic voice counts as speech.
    vad = silero.VAD.load(
        sample_rate=8000, min_silence_duration=0.3, activation_threshold=0.05,
        deactivation_threshold=0.03,
    )  # fmt: skip
    stream, plain = SplitVAD(vad, RATE).stream(), vad.stream()
    for i in range(0, len(clean), 160):
        x = clean[i : i + 160]
        stream.push_frame(frame(x, (x // 2).tobytes()))
        plain.push_frame(frame(x, None))
    stream.end_input()
    plain.end_input()
    want, got = await turns(plain), await turns(stream)
    assert want and len(want) == len(got)
    for w, g in zip(want, got, strict=True):
        assert np.array_equal(g, w // 2)
    await stream.aclose()
    await plain.aclose()
