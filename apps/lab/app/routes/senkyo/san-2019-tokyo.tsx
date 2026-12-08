import { Slider } from '@base-ui/react/slider';
import { IconAnchor } from '@hideo54/ui/components/iconTools';
import { type MouseEvent, useEffect, useRef, useState } from 'react';
import { FaWikipediaW } from 'react-icons/fa';
import { IoOpenOutline } from 'react-icons/io5';
import votesPercentJson from '../../../data/san-2019-tokyo-percent.json';
import votesJson from '../../../data/san-2019-tokyo-votes.json';
import yukenshasuJson from '../../../data/san-2019-tokyo-yukenshasu.json';
import districtNamesJson from '../../../data/tokyo-district-name-dict.json';
import mapSvg from '../../assets/Map_of_Tokyo_Ja.svg?raw';
import mapSvgUrl from '../../assets/Map_of_Tokyo_Ja.svg?url';
import Layout from '../../components/Layout';

const districtNames: Record<string, string> = districtNamesJson;
const votesPercent: Record<string, Record<string, number>> = votesPercentJson;
const votes: Record<string, Record<string, number>> = votesJson;
const yukenshasu: Record<string, number> = yukenshasuJson;

const mapInnerSvg = mapSvg
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '');

const mainViewBox = '28 12 747 375';
const tokubetsukuViewBox = '501 89 275 279';

const tokubetsukuIds = [
    'chiyoda',
    'chuo',
    'minato',
    'shinjuku',
    'bunkyo',
    'taito',
    'sumida',
    'koto',
    'shinagawa',
    'meguro',
    'ota',
    'setagaya',
    'shibuya',
    'nakano',
    'suginami',
    'toshima',
    'kita',
    'arakawa',
    'itabashi',
    'nerima',
    'adachi',
    'katsushika',
    'edogawa',
];

const tokaIds = [
    'hachioji',
    'tachikawa',
    'musashino',
    'mitaka',
    'ome',
    'fuchu',
    'akishima',
    'chofu',
    'machida',
    'koganei',
    'kodaira',
    'hino',
    'higashimurayama',
    'kokubunji',
    'kunitachi',
    'fussa',
    'komae',
    'higashiyamato',
    'kiyose',
    'higashikurume',
    'musashimurayama',
    'tama',
    'inagi',
    'hamura',
    'akiruno',
    'nishitokyo',
    'mizuho',
    'hinode',
    'hinohara',
    'okutama',
];

const parties = [
    '自由民主党',
    '立憲民主党',
    '公明党',
    '日本維新の会',
    '日本共産党',
    '国民民主党',
    'れいわ新選組',
    '社会民主党',
    'NHKから国民を守る党',
];

// https://stackoverflow.com/a/46628410/5864292
const jetColor = (v: number) => {
    const clamp = (x: number) => Math.min(1, Math.max(0, x));
    const t = v * 2 - 1;
    return `#${[
        clamp(1.5 - Math.abs(2 * t - 1)),
        clamp(1.5 - Math.abs(2 * t)),
        clamp(1.5 - Math.abs(2 * t + 1)),
    ]
        .map(c =>
            Math.floor(c * 255)
                .toString(16)
                .padStart(2, '0'),
        )
        .join('')}`;
};

const jetGradient = `linear-gradient(to right, ${[0, 0.2, 0.4, 0.6, 0.8, 1].map(jetColor).join(', ')})`;

const App = () => {
    const [party, setParty] = useState(parties[0]);
    const [min, setMin] = useState(0);
    const [max, setMax] = useState(50);
    const [tokubetsukuOnly, setTokubetsukuOnly] = useState(false);
    const [selectedId, setSelectedId] = useState<string>();
    const svgRef = useRef<SVGSVGElement>(null);

    const scale = (id: string) =>
        (100 * votesPercent[id][party] - min) / (max - min);

    const fillCss = [
        ...tokubetsukuIds.map(id => ['tokubetsuku', id]),
        ...(tokubetsukuOnly ? [] : tokaIds.map(id => ['toka', id])),
    ]
        .map(
            ([group, id]) =>
                `#tokyo-map #${group} #${id}{fill:${jetColor(scale(id))};}`,
        )
        .join('');

    useEffect(() => {
        const svg = svgRef.current;
        if (!svg) return;
        for (const e of svg.querySelectorAll('.selection')) e.remove();
        if (!selectedId || selectedId === 'toshobu') return;
        const selected = svg.querySelector(
            `#tokubetsuku #${selectedId}, #toka #${selectedId}`,
        );
        if (!selected) return;
        const copy = selected.cloneNode() as SVGPathElement;
        copy.classList.add('selection');
        svg.querySelector('#main')?.appendChild(copy);
    }, [selectedId]);

    const handleMapClick = (e: MouseEvent<SVGSVGElement>) => {
        const path = (e.target as Element).closest('path');
        const group = path?.parentElement?.id;
        if (path && (group === 'tokubetsuku' || group === 'toka')) {
            setSelectedId(path.id);
        }
    };

    const targetId = selectedId ?? 'all';
    const islandsScale = scale('toshobu');

    return (
        <Layout
            description='2019年に行われた参院選の開票結果を使って、東京都の区画別の投票傾向をヴィジュアライズしています。'
            imageUrl='https://lab.hideo54.com/images/san-2019-tokyo.png'
            title='2019年参院選における東京都の区画別投票傾向 | hideo54 Lab'
            twitterCardType='summary_large_image'
        >
            <h1 className='typography-h1'>
                2019年参院選における東京都の区画別投票傾向
            </h1>
            <div className='my-6 flex flex-col gap-4'>
                <select
                    className='select mx-auto'
                    onChange={e => setParty(e.target.value)}
                    value={party}
                >
                    {parties.map(p => (
                        <option key={p} value={p}>
                            {p}
                        </option>
                    ))}
                </select>
                <div>
                    <Slider.Root
                        max={50}
                        min={0}
                        minStepsBetweenValues={1}
                        onValueChange={([newMin, newMax]) => {
                            setMin(newMin);
                            setMax(newMax);
                        }}
                        value={[min, max]}
                    >
                        <Slider.Control className='flex w-full touch-none items-center pt-6 pb-2'>
                            <Slider.Track className='bg-base-300 h-1 w-full rounded'>
                                <Slider.Indicator
                                    className='rounded'
                                    style={{ background: jetGradient }}
                                />
                                {['下限', '上限'].map((label, i) => (
                                    <Slider.Thumb
                                        className='bg-base-100 ring-primary focus-visible:outline-primary size-4 rounded-full shadow ring-2 focus-visible:outline-2 focus-visible:outline-offset-2'
                                        getAriaLabel={() => label}
                                        index={i}
                                        key={label}
                                    >
                                        <span className='absolute bottom-full left-1/2 mb-1 -translate-x-1/2 tabular-nums'>
                                            {[min, max][i]}%
                                        </span>
                                    </Slider.Thumb>
                                ))}
                            </Slider.Track>
                        </Slider.Control>
                    </Slider.Root>
                </div>
                <label className='label'>
                    <input
                        checked={tokubetsukuOnly}
                        className='toggle toggle-primary toggle-sm'
                        onChange={e => {
                            setTokubetsukuOnly(e.target.checked);
                            setSelectedId(undefined);
                        }}
                        type='checkbox'
                    />
                    特別区のみを表示
                </label>
            </div>
            {/* biome-ignore lint/a11y/useKeyWithClickEvents: 地図上の区画選択はポインタ操作専用 */}
            <svg
                className='mx-auto max-h-[60vh] w-full cursor-pointer'
                dangerouslySetInnerHTML={{ __html: mapInnerSvg }}
                id='tokyo-map'
                onClick={handleMapClick}
                ref={svgRef}
                role='img'
                viewBox={tokubetsukuOnly ? tokubetsukuViewBox : mainViewBox}
            />
            {!tokubetsukuOnly && (
                <button
                    className='ml-auto block h-10 w-20 border border-neutral-800'
                    onClick={() => setSelectedId('toshobu')}
                    style={{
                        backgroundColor: jetColor(islandsScale),
                        borderWidth: selectedId === 'toshobu' ? 4 : 1,
                        color:
                            0.3 < islandsScale && islandsScale < 0.74
                                ? '#333333'
                                : 'white',
                    }}
                    type='button'
                >
                    島しょ部
                </button>
            )}
            <style>{`
                #tokyo-map #main {
                    fill: white;
                    stroke: #333333;
                    stroke-width: 0.5;
                }
                #tokyo-map #toshobu,
                #tokyo-map #lakes,
                #tokyo-map #outside${tokubetsukuOnly ? ', #tokyo-map #toka' : ''} {
                    display: none;
                }
                #tokyo-map .selection {
                    fill-opacity: 0;
                    stroke-width: 4;
                    stroke-linejoin: round;
                    pointer-events: none;
                }
                ${fillCss}
            `}</style>
            <h2 className='typography-h2'>
                {selectedId ? districtNames[selectedId] : '東京都全体'}
            </h2>
            <ul className='typography-list'>
                <li>当時の有権者数: {yukenshasu[targetId].toLocaleString()}</li>
                <li>投票数: {votes[targetId].all.toLocaleString()}</li>
                <li>
                    比例代表における{party}の得票数:{' '}
                    {votes[targetId][party].toLocaleString()}
                </li>
                <li>
                    比例代表における{party}の得票率:{' '}
                    {Math.round(votesPercent[targetId][party] * 1000) / 10}%
                </li>
            </ul>
            {selectedId ? (
                <button
                    className='btn btn-sm'
                    onClick={() => setSelectedId(undefined)}
                    type='button'
                >
                    選択を解除
                </button>
            ) : (
                <p className='typography-p'>
                    地図上の区画を選択すると、その区画の数字を表示します。
                </p>
            )}
            <h2 className='typography-h2'>注意</h2>
            <ul className='typography-list'>
                <li>
                    得票率が指定した範囲に収まらない場合、高低とも黒色になることに注意してください。
                </li>
                <li>
                    党名は2019年7月当時のものです。当時の「NHKから国民を守る党」は、現在「嵐の党」に改名しています。
                </li>
                <li>
                    当時の「立憲民主党」と「国民民主党」は、2020年9月に合流しています
                    (現在の立憲民主党)。
                </li>
                <li>
                    ご意見・ご感想・ご要望などあればhideo54へ。(Twitter:{' '}
                    <IconAnchor
                        href='https://twitter.com/hideo54'
                        RightIcon={IoOpenOutline}
                    >
                        @hideo54
                    </IconAnchor>
                    )
                </li>
            </ul>
            <h2 className='typography-h2'>クレジット</h2>
            <p className='typography-p'>
                開票データは、東京都選挙管理委員会事務局の「
                <IconAnchor
                    href='https://www.senkyo.metro.tokyo.lg.jp/election/sanngiin-all/sanngiin-sokuhou2019/'
                    RightIcon={IoOpenOutline}
                >
                    参議院議員選挙（令和元年7月21日執行） 投開票結果
                </IconAnchor>
                」ページからダウンロードできる「政党等別得票総数開票区別一覧」データから、「得票総数」の値を用いています。つまり、「政党等の得票総数」と「名簿登載者の得票総数」を足した値です。
            </p>
            <p className='typography-p'>
                東京都区画地図は、Lincun, ニンジンシチュー, LT sfm による{' '}
                <IconAnchor
                    href='https://ja.wikipedia.org/wiki/%E3%83%95%E3%82%A1%E3%82%A4%E3%83%AB:%E5%8C%85%E6%8B%AC%E8%87%AA%E6%B2%BB%E4%BD%93%E5%8C%BA%E7%94%BB%E5%9B%B3_13000.svg'
                    LeftIcon={FaWikipediaW}
                    RightIcon={IoOpenOutline}
                >
                    ファイル:包括自治体区画図 13000.svg
                </IconAnchor>{' '}
                (GNU Free Documentation License)
                に、リンクの削除、不要なデータを取り除く軽量化、IDの付与などの改変を独自に加えたものです。このファイルは
                <a href={mapSvgUrl}>こちら</a>にて、同じ GNU Free Documentation
                License のもと公開しています。
            </p>
        </Layout>
    );
};

export default App;
