export const noteNames = [
    'C',
    'C#',
    'D',
    'D#',
    'E',
    'F',
    'F#',
    'G',
    'G#',
    'A',
    'A#',
    'B',
] as const;

export type NoteName = (typeof noteNames)[number];

const a4Hz = 440;
const a4MidiNumber = 69;

export const midiNumberToHz = (midiNumber: number) =>
    a4Hz * 2 ** ((midiNumber - a4MidiNumber) / 12);

export const midiNumberToNoteName = (midiNumber: number) =>
    `${noteNames[midiNumber % 12]}${Math.floor(midiNumber / 12) - 1}`;

export const noteToMidiNumber = (noteName: NoteName, octave: number) =>
    (octave + 1) * 12 + noteNames.indexOf(noteName);

export const hzToMidiNumber = (hz: number) =>
    Math.round(12 * Math.log2(hz / a4Hz)) + a4MidiNumber;

let audioContext: AudioContext | undefined;
let masterGain: GainNode | undefined;

// ユーザー操作前に作った AudioContext は suspended になるので、鳴らす直前に作成・再開する
export const getAudioContext = () => {
    audioContext ??= new AudioContext();
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
};

const getMasterGain = (context: AudioContext) => {
    if (!masterGain) {
        masterGain = context.createGain();
        masterGain.gain.value = 0.3;
        const limiter = new DynamicsCompressorNode(context, {
            attack: 0.003,
            knee: 0,
            ratio: 20,
            release: 0.1,
            threshold: -3,
        });
        masterGain.connect(limiter).connect(context.destination);
    }
    return masterGain;
};

const harmonicAmplitudes = [1, 0.5, 0.3, 0.2, 0.12, 0.08, 0.05, 0.03];
const amplitudeSum = harmonicAmplitudes.reduce((a, b) => a + b);
const inharmonicity = 0.0003;
const attackSecond = 0.005;
const releaseTimeConstant = 0.03;

// 倍音ごとに減衰させるとピアノに近づく。高い倍音ほど、また高い音ほど早く減衰する
export const playSound = (hz: number, second: number, delay = 0) => {
    const context = getAudioContext();
    const startTime = context.currentTime + delay;
    const endTime = startTime + second;
    const decaySecond = 1.2 * Math.sqrt(261.63 / hz);
    const noteGain = context.createGain();
    noteGain.gain.setTargetAtTime(0, endTime, releaseTimeConstant);
    noteGain.connect(getMasterGain(context));
    const oscillators = harmonicAmplitudes.flatMap((amplitude, i) => {
        const n = i + 1;
        const frequency = hz * n * Math.sqrt(1 + inharmonicity * n ** 2);
        if (frequency >= context.sampleRate / 2) return [];
        const oscillator = context.createOscillator();
        oscillator.frequency.value = frequency;
        const gainNode = context.createGain();
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(
            amplitude / amplitudeSum,
            startTime + attackSecond,
        );
        gainNode.gain.setTargetAtTime(
            0,
            startTime + attackSecond,
            decaySecond / n,
        );
        oscillator.connect(gainNode).connect(noteGain);
        oscillator.start(startTime);
        oscillator.stop(endTime + releaseTimeConstant * 10);
        return [oscillator];
    });
    return () => {
        const now = context.currentTime;
        noteGain.gain.cancelScheduledValues(now);
        noteGain.gain.setTargetAtTime(0, now, releaseTimeConstant / 3);
        for (const oscillator of oscillators)
            oscillator.stop(now + releaseTimeConstant * 3);
    };
};
