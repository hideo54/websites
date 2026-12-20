import clsx from 'clsx';
import { useEffect, useRef, useState } from 'react';
import { IoAddCircle, IoPlay, IoRemoveCircle, IoStop } from 'react-icons/io5';
import Layout from '../../components/Layout';
import Piano from '../../components/Piano';
import {
    getAudioContext,
    midiNumberToHz,
    midiNumberToNoteName,
    type NoteName,
    noteToMidiNumber,
    playSound,
} from '../../lib/music';

const minOctave = 2;
const maxOctave = 5;

const phrase = [
    { lyric: 'ま', semitones: 0 },
    { lyric: 'め', semitones: 2 },
    { lyric: 'ま', semitones: 4 },
    { lyric: 'め', semitones: 5 },
    { lyric: 'ま', semitones: 7 },
    { lyric: 'め', semitones: 5 },
    { lyric: 'ま', semitones: 4 },
    { lyric: 'め', semitones: 2 },
    { lyric: 'ま〜', semitones: 0 },
];
const topSemitones = Math.max(...phrase.map(({ semitones }) => semitones));
const bpm = 160;
const lastNoteBeats = 4;
const cueBeats = 4;
const phraseBeats = phrase.length - 1 + lastNoteBeats;
const beatsPerRound = phraseBeats + cueBeats;
const cueIndex = -1;

type Position = { round: number; index: number };

const Stepper = ({
    label,
    value,
    min,
    max,
    onChange,
    disabled,
    children,
}: {
    label: string;
    value: number;
    min: number;
    max: number;
    onChange: (value: number) => void;
    disabled?: boolean;
    children: React.ReactNode;
}) => (
    <div className='flex flex-col items-center gap-2'>
        <span className='font-bold'>{label}</span>
        <div className='flex items-center gap-4'>
            <button
                aria-label={`${label}を減らす`}
                className='btn btn-circle btn-ghost'
                disabled={disabled || value <= min}
                onClick={() => onChange(value - 1)}
                type='button'
            >
                <IoRemoveCircle size='2em' />
            </button>
            <div className='w-20 text-center text-3xl font-extrabold'>
                {children}
            </div>
            <button
                aria-label={`${label}を増やす`}
                className='btn btn-circle btn-ghost'
                disabled={disabled || value >= max}
                onClick={() => onChange(value + 1)}
                type='button'
            >
                <IoAddCircle size='2em' />
            </button>
        </div>
    </div>
);

const App = () => {
    const [noteName, setNoteName] = useState<NoteName>('D#');
    const [octave, setOctave] = useState(3);
    const [rounds, setRounds] = useState(8);
    const [position, setPosition] = useState<Position>();
    const [progress, setProgress] = useState(0);
    const oscillatorsRef = useRef<OscillatorNode[]>([]);
    const frameRef = useRef<number>(undefined);

    const startMidiNumber = noteToMidiNumber(noteName, octave);
    const isPlaying = position !== undefined;
    const currentRootMidiNumber = startMidiNumber + (position?.round ?? 0);
    const totalBeats = (rounds - 1) * beatsPerRound + phraseBeats;

    const stop = () => {
        for (const oscillator of oscillatorsRef.current) oscillator.stop();
        oscillatorsRef.current = [];
        if (frameRef.current !== undefined)
            cancelAnimationFrame(frameRef.current);
        setPosition(undefined);
    };

    useEffect(() => stop, []);

    const play = () => {
        const context = getAudioContext();
        const beat = 60 / bpm;
        const startTime = context.currentTime + 0.1;
        const schedule: (Position & { time: number })[] = [];
        for (let round = 0; round < rounds; round++) {
            const roundStartTime = startTime + round * beatsPerRound * beat;
            phrase.forEach(({ semitones }, index) => {
                const time = roundStartTime + index * beat;
                const isLast = index === phrase.length - 1;
                oscillatorsRef.current.push(
                    playSound(
                        midiNumberToHz(startMidiNumber + round + semitones),
                        (isLast ? lastNoteBeats : 1) * beat * 0.95,
                        time - context.currentTime,
                    ),
                );
                schedule.push({ index, round, time });
            });
            if (round === rounds - 1) break;
            const cueTime = roundStartTime + phraseBeats * beat;
            oscillatorsRef.current.push(
                playSound(
                    midiNumberToHz(startMidiNumber + round + 1),
                    cueBeats * beat * 0.95,
                    cueTime - context.currentTime,
                ),
            );
            schedule.push({ index: cueIndex, round, time: cueTime });
        }
        const endTime = startTime + totalBeats * beat;
        setPosition({ index: 0, round: 0 });
        const tick = () => {
            const now = context.currentTime;
            if (now >= endTime) {
                stop();
                return;
            }
            const current = schedule.findLast(({ time }) => time <= now);
            if (current)
                setPosition({ index: current.index, round: current.round });
            setProgress(Math.max(0, now - startTime) / (endTime - startTime));
            frameRef.current = requestAnimationFrame(tick);
        };
        tick();
    };

    return (
        <Layout
            description='「まめまめまめまめま〜」の発声練習を、半音ずつ上げながら再生します。'
            title='発声練習くん | hideo54 Lab'
        >
            <h1 className='typography-h1'>発声練習くん</h1>
            <p className='typography-p'>
                「まめまめまめまめま〜」の発声練習を、半音ずつ上げながら再生します。
            </p>
            <div className='my-8 flex flex-wrap items-center justify-center gap-8'>
                <Stepper
                    disabled={isPlaying}
                    label='開始音'
                    max={maxOctave}
                    min={minOctave}
                    onChange={setOctave}
                    value={octave}
                >
                    {noteName}
                    {octave}
                </Stepper>
                <Stepper
                    disabled={isPlaying}
                    label='回数'
                    max={24}
                    min={1}
                    onChange={setRounds}
                    value={rounds}
                >
                    {rounds}
                </Stepper>
            </div>
            <div className='mx-auto h-48 max-w-lg'>
                <Piano
                    onClick={selected => {
                        if (isPlaying) return;
                        setNoteName(selected);
                        playSound(
                            midiNumberToHz(noteToMidiNumber(selected, octave)),
                            1.5,
                        );
                    }}
                    selected={noteName}
                />
            </div>
            <p className='my-4 text-center'>
                開始音 {midiNumberToNoteName(startMidiNumber)} 〜{' '}
                {midiNumberToNoteName(startMidiNumber + rounds - 1)} / 最高音{' '}
                {midiNumberToNoteName(
                    startMidiNumber + rounds - 1 + topSemitones,
                )}
            </p>
            <div className='mt-8 flex justify-center'>
                <button
                    className='btn btn-primary btn-lg'
                    onClick={isPlaying ? stop : play}
                    type='button'
                >
                    {isPlaying ? <IoStop /> : <IoPlay />}
                    {isPlaying ? '停止' : '再生'}
                </button>
            </div>
            {isPlaying && (
                <div className='mx-auto mt-8 flex max-w-md flex-col items-center gap-2'>
                    <progress
                        className='progress progress-primary w-full [&::-moz-progress-bar]:transition-none [&::-webkit-progress-value]:transition-none'
                        max={1}
                        value={progress}
                    />
                    <div className='relative h-2 w-full'>
                        {Array.from({ length: rounds + 1 }, (_, round) => (
                            <span
                                className={clsx(
                                    'absolute h-full w-0.5 -translate-x-1/2',
                                    round <= position.round
                                        ? 'bg-primary'
                                        : 'bg-base-300',
                                )}
                                key={round}
                                style={{
                                    left: `${(Math.min(round * beatsPerRound, totalBeats) / totalBeats) * 100}%`,
                                }}
                            />
                        ))}
                    </div>
                    <span
                        className={clsx(
                            'badge badge-primary badge-lg mt-2',
                            position.index !== cueIndex && 'invisible',
                        )}
                    >
                        合図: {midiNumberToNoteName(currentRootMidiNumber + 1)}
                    </span>
                </div>
            )}
            <div className='my-4 flex flex-wrap justify-center gap-2'>
                {phrase.map(({ lyric, semitones }, index) => (
                    <div
                        className={clsx(
                            'card card-border w-16 items-center p-2 transition',
                            position?.index === index &&
                                'border-primary bg-primary text-primary-content',
                        )}
                        key={index}
                    >
                        <span className='text-2xl font-bold'>{lyric}</span>
                        <span>
                            {midiNumberToNoteName(
                                currentRootMidiNumber + semitones,
                            )}
                        </span>
                    </div>
                ))}
            </div>
        </Layout>
    );
};

export default App;
