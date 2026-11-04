import { XMLParser } from 'fast-xml-parser';
import JSZip from 'jszip';
import { useState } from 'react';
import { IoPlayCircleOutline } from 'react-icons/io5';
import {
    Bar,
    BarChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import Layout from '../../components/Layout';
import type { MuseScore } from '../../lib/MuseScore';
import {
    midiNumberToHz,
    midiNumberToNoteName,
    playSound,
} from '../../lib/music';

const toArray = <T,>(value: T | T[] | undefined) =>
    value === undefined ? [] : Array.isArray(value) ? value : [value];

const getPitches = (scoreData: MuseScore, partIndex: number) =>
    toArray(scoreData.Score.Staff[partIndex].Measure)
        .flatMap(measure => toArray(measure.voice.Chord))
        .flatMap(chord => toArray(chord.Note))
        .map(note => note.pitch);

const countBy = (values: number[]) => {
    const counts = new Map<number, number>();
    for (const value of values) {
        counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return counts;
};

const loadScore = async (file: File) => {
    const zip = await new JSZip().loadAsync(await file.arrayBuffer());
    const mscxFile = Object.values(zip.files).find(f =>
        f.name.endsWith('.mscx'),
    );
    if (!mscxFile) throw new Error('.mscx ファイルが見つかりません。');
    const xml = await mscxFile.async('string');
    return new XMLParser().parse(xml).museScore as MuseScore;
};

const PitchDistribution = ({ scoreData }: { scoreData: MuseScore }) => {
    const partNames = toArray(scoreData.Score.Part).map(
        part => part.Instrument.longName,
    );
    const [selectedPartIndex, setSelectedPartIndex] = useState(0);
    const allPitches = partNames.map((_, i) => getPitches(scoreData, i));
    const flatPitches = allPitches.flat();
    const minPitch = Math.min(...flatPitches);
    const maxPitch = Math.max(...flatPitches);
    const maxCount = Math.max(
        ...allPitches.flatMap(pitches => [...countBy(pitches).values()]),
    );
    const counts = countBy(allPitches[selectedPartIndex]);
    const data = Array.from(
        { length: maxPitch - minPitch + 1 },
        (_, i) => minPitch + i,
    ).map(pitch => ({
        count: counts.get(pitch) ?? 0,
        pitch,
        pitchName: midiNumberToNoteName(pitch),
    }));
    return (
        <section>
            <h2 className='typography-h2'>音の高さの分布</h2>
            <p className='typography-p'>
                音の長さは考慮しておらず、純粋に音符の数のみをカウントしています。棒をクリックするとその音を再生します。
            </p>
            <select
                className='select my-4'
                onChange={e => setSelectedPartIndex(Number(e.target.value))}
                value={selectedPartIndex}
            >
                {partNames.map((partName, i) => (
                    <option key={partName} value={i}>
                        {partName}
                    </option>
                ))}
            </select>
            <ResponsiveContainer height={400} width='100%'>
                <BarChart data={data} margin={{ left: -20, top: 20 }}>
                    <XAxis dataKey='pitchName' />
                    <YAxis domain={[0, Math.floor(maxCount * 1.1)]} />
                    <Tooltip />
                    <Bar
                        className='cursor-pointer fill-primary'
                        dataKey='count'
                        name='音符の数'
                        onClick={entry =>
                            playSound(
                                midiNumberToHz(
                                    (entry.payload as { pitch: number }).pitch,
                                ),
                                2,
                            )
                        }
                    />
                </BarChart>
            </ResponsiveContainer>
        </section>
    );
};

const FirstPitches = ({ scoreData }: { scoreData: MuseScore }) => {
    const partNames = toArray(scoreData.Score.Part).map(
        part => part.Instrument.longName,
    );
    return (
        <section>
            <h2 className='typography-h2'>はじめの音</h2>
            <table className='typography-table'>
                <tbody>
                    {partNames.map((partName, i) => {
                        const firstPitch = getPitches(scoreData, i).at(0);
                        return (
                            <tr key={partName}>
                                <th>{partName}</th>
                                <td>
                                    {firstPitch !== undefined && (
                                        <button
                                            className='btn btn-ghost btn-sm'
                                            onClick={() =>
                                                playSound(
                                                    midiNumberToHz(firstPitch),
                                                    2,
                                                )
                                            }
                                            type='button'
                                        >
                                            <IoPlayCircleOutline size='1.5em' />
                                            {midiNumberToNoteName(firstPitch)}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </section>
    );
};

const App = () => {
    const [scoreData, setScoreData] = useState<MuseScore>();
    const [error, setError] = useState<string>();
    return (
        <Layout
            description='MuseScore 楽譜ファイルを読み取り、詳細を表示します。'
            title='MuseScore Inspector | hideo54 Lab'
        >
            <h1 className='typography-h1'>
                MuseScore Inspector{' '}
                <span className='badge badge-warning align-middle'>beta</span>
            </h1>
            <p className='typography-p'>
                MuseScore
                楽譜ファイルを読み取り、詳細を表示します。楽譜データはブラウザ内で処理され、アップロードは発生しません。
            </p>
            <p className='typography-p'>
                まだ検証が足りていないため、おかしな結果になる楽譜があればお問い合わせください。iPhone
                で音が鳴らない場合は、消音モードをオフにしてください。
            </p>
            <fieldset className='fieldset my-4'>
                <legend className='fieldset-legend'>
                    MuseScore ファイル (.mscz)
                </legend>
                <input
                    accept='.mscz'
                    className='file-input w-full'
                    onChange={async e => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                            setScoreData(await loadScore(file));
                            setError(undefined);
                        } catch (e) {
                            setError(
                                e instanceof Error ? e.message : String(e),
                            );
                        }
                    }}
                    type='file'
                />
            </fieldset>
            {error && <p className='text-error'>{error}</p>}
            {scoreData && (
                <>
                    <PitchDistribution scoreData={scoreData} />
                    <FirstPitches scoreData={scoreData} />
                </>
            )}
        </Layout>
    );
};

export default App;
