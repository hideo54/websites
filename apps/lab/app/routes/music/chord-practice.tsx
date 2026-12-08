import clsx from 'clsx';
import { useState } from 'react';
import {
    IoAddCircle,
    IoArrowDown,
    IoPlay,
    IoRemoveCircle,
} from 'react-icons/io5';
import Layout from '../../components/Layout';
import Piano from '../../components/Piano';
import {
    midiNumberToHz,
    midiNumberToNoteName,
    type NoteName,
    noteToMidiNumber,
    playSound,
} from '../../lib/music';

const minOctave = 2;
const maxOctave = 5;
const second = 2;

const intervals = [
    { degree: 1, semitones: 0 },
    { degree: 3, semitones: 4 },
    { degree: 5, semitones: 7 },
];

const ToneButton = ({
    degree,
    midiNumber,
}: {
    degree: number;
    midiNumber: number;
}) => {
    const [isPlaying, setIsPlaying] = useState(false);
    return (
        <button
            className={clsx(
                'card card-border w-28 items-center p-4 transition',
                isPlaying
                    ? 'border-primary bg-primary text-primary-content'
                    : 'hover:border-primary',
            )}
            onClick={() => {
                playSound(midiNumberToHz(midiNumber), second);
                setIsPlaying(true);
                setTimeout(() => setIsPlaying(false), second * 1000);
            }}
            type='button'
        >
            <span className='font-bold'>{degree}度</span>
            <span className='font-bold text-2xl'>
                {midiNumberToNoteName(midiNumber)}
            </span>
            <IoPlay size='2em' />
        </button>
    );
};

const App = () => {
    const [noteName, setNoteName] = useState<NoteName>('C');
    const [octave, setOctave] = useState(3);
    const rootMidiNumber = noteToMidiNumber(noteName, octave);
    return (
        <Layout
            description='基準音を選ぶと、その音と、3度・5度上の音を再生できます。'
            title='和音練習くん | hideo54 Lab'
        >
            <h1 className='typography-h1'>和音練習くん</h1>
            <p className='typography-p'>
                基準音を選ぶと、その音と、3度・5度上の音を再生できます。
            </p>
            <div className='my-8 flex items-center justify-center gap-8'>
                <button
                    aria-label='1オクターブ下げる'
                    className='btn btn-circle btn-ghost'
                    disabled={octave <= minOctave}
                    onClick={() => setOctave(octave - 1)}
                    type='button'
                >
                    <IoRemoveCircle size='2.5em' />
                </button>
                <div className='w-24 text-center font-extrabold text-5xl'>
                    {noteName}
                    {octave}
                </div>
                <button
                    aria-label='1オクターブ上げる'
                    className='btn btn-circle btn-ghost'
                    disabled={octave >= maxOctave}
                    onClick={() => setOctave(octave + 1)}
                    type='button'
                >
                    <IoAddCircle size='2.5em' />
                </button>
            </div>
            <div className='mx-auto h-48 max-w-lg'>
                <Piano
                    onClick={selected => {
                        setNoteName(selected);
                        playSound(
                            midiNumberToHz(noteToMidiNumber(selected, octave)),
                            1.5,
                        );
                    }}
                    selected={noteName}
                />
            </div>
            <IoArrowDown className='mx-auto my-8' size='2.5em' />
            <div className='flex justify-center gap-4'>
                {intervals.map(({ degree, semitones }) => (
                    <ToneButton
                        degree={degree}
                        key={degree}
                        midiNumber={rootMidiNumber + semitones}
                    />
                ))}
            </div>
        </Layout>
    );
};

export default App;
