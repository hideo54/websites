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

// ユーザー操作前に作った AudioContext は suspended になるので、鳴らす直前に作成・再開する
export const getAudioContext = () => {
    audioContext ??= new AudioContext();
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
};

export const playSound = (hz: number, second: number) => {
    const context = getAudioContext();
    const oscillator = context.createOscillator();
    oscillator.frequency.value = hz;
    const gainNode = context.createGain();
    gainNode.gain.setValueAtTime(1, context.currentTime);
    gainNode.gain.linearRampToValueAtTime(0, context.currentTime + second);
    oscillator.connect(gainNode).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + second);
};
