import { IconAnchor } from '@hideo54/ui/components/iconTools';
import { useState } from 'react';
import { IoOpenOutline } from 'react-icons/io5';
import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import pollsJson from '../../../data/todaishimbun-polls.json';
import Layout from '../../components/Layout';

const parties = [
    { color: '#777777', id: 'none', name: '支持政党なし' },
    { color: '#d7033a', id: 'jimin', name: '自由民主党' },
    { color: '#004098', id: 'minshin', name: '民進党' },
    {
        color: '#004098',
        id: 'rikken-minshu-2017',
        name: '立憲民主党 (2017 - 2020)',
    },
    { color: '#004098', id: 'rikken-minshu', name: '立憲民主党' },
    {
        color: '#f8bc00',
        id: 'kokumin-minshu-2018',
        name: '国民民主党 (2018 - 2020)',
    },
    { color: '#f8bc00', id: 'kokumin-minshu', name: '国民民主党' },
    { color: '#36c200', id: 'ishin', name: '日本維新の会' },
    { color: '#7957da', id: 'kyosan', name: '日本共産党' },
];

const sources = [
    {
        title: '東大新入生アンケート2017② 支持政党は自民36%、民進3.4% 無支持は4%減',
        url: 'https://www.todaishimbun.org/survey20170422/',
        year: 2017,
    },
    {
        title: '【新入生アンケート2018 ④社会問題】憲法に自衛隊明記「賛成」52%',
        url: 'https://www.todaishimbun.org/survey20180428/',
        year: 2018,
    },
    {
        title: '新入生アンケート2019分析① 32.5%が「学生の男女比問題なし」 自民党支持率は低下',
        url: 'https://www.todaishimbun.org/questionnaire20190425/',
        year: 2019,
    },
    {
        title: '新入生アンケート2020分析④ 社会問題編 オリ委員による「東大女子お断り」サークルの新歓制限「適切」78%',
        url: 'https://www.todaishimbun.org/enquate2020_4_20200504/',
        year: 2020,
    },
    {
        title: '【新入生アンケート2021】77%が対面授業を希望 今年の新入生の傾向とは？',
        url: 'https://www.todaishimbun.org/questionnaire0422/',
        year: 2021,
    },
    {
        title: '【新入生アンケート2022 ④社会問題】対面授業中心84%で最多',
        url: 'https://www.todaishimbun.org/questionnaire_20220426/',
        year: 2022,
    },
    {
        note: '小数点第1位はグラフのピクセル数から算出',
        title: '【新入生アンケート2023 ④社会問題】東大の男女比「問題だ」 昨年から16ポイント減',
        url: 'https://www.todaishimbun.org/questionnaire4_20230504/',
        year: 2023,
    },
    {
        note: '小数点第1位はグラフのピクセル数から算出',
        title: '【新入生アンケート2024 社会問題】東大が発表した5年制新課程開設 約7割が「評価する」',
        url: 'https://www.todaishimbun.org/questionnaire4_20240417/',
        year: 2024,
    },
];

type Row = { year: number; method: string } & Record<string, number | string>;

const Graph = () => {
    const [shouldSplitOnline, setShouldSplitOnline] = useState(true);
    const [shouldZoom, setShouldZoom] = useState(false);
    const [shouldConnectParties, setShouldConnectParties] = useState(false);
    const rows = pollsJson['party-approval']
        .map(({ year, method, rate }) => ({
            method,
            year,
            ...(shouldConnectParties
                ? Object.fromEntries(
                      Object.entries(rate).map(([partyId, value]) => [
                          partyId.replace(/-\d+$/, ''),
                          value,
                      ]),
                  )
                : rate),
        }))
        .reverse() as Row[];
    const shownParties = shouldConnectParties
        ? parties.filter(({ id }) => !/-\d+$/.test(id))
        : parties;
    const checkboxes = [
        {
            checked: shouldZoom,
            label: '15%以下を拡大',
            onChange: setShouldZoom,
        },
        {
            checked: !shouldSplitOnline,
            label: 'オンライン調査を連続して表示する',
            onChange: (checked: boolean) => setShouldSplitOnline(!checked),
        },
        {
            checked: shouldConnectParties,
            label: '旧新の立憲民主党・国民民主党を連続して表示する',
            onChange: setShouldConnectParties,
        },
    ];
    return (
        <div>
            <div className='my-4 flex flex-col gap-2'>
                {checkboxes.map(({ checked, label, onChange }) => (
                    <label className='label' key={label}>
                        <input
                            checked={checked}
                            className='checkbox checkbox-primary checkbox-sm'
                            onChange={e => onChange(e.target.checked)}
                            type='checkbox'
                        />
                        {label}
                    </label>
                ))}
            </div>
            <ResponsiveContainer height={500} width='100%'>
                <LineChart data={rows} margin={{ left: -20 }}>
                    <CartesianGrid strokeDasharray='3 3' />
                    <XAxis dataKey='year' />
                    <YAxis
                        allowDataOverflow
                        domain={shouldZoom ? [0, 15] : [0, 'auto']}
                        type='number'
                        unit='%'
                    />
                    <Tooltip />
                    <Legend />
                    {shownParties.flatMap(({ id, name, color }) =>
                        shouldSplitOnline
                            ? ['onsite', 'online'].map(method => (
                                  <Line
                                      dataKey={(row: Row) =>
                                          row.method === method ? row[id] : null
                                      }
                                      key={`${id}-${method}`}
                                      legendType={
                                          method === 'online' ? 'none' : 'line'
                                      }
                                      name={name}
                                      stroke={color}
                                      type='monotone'
                                  />
                              ))
                            : [
                                  <Line
                                      dataKey={id}
                                      key={id}
                                      name={name}
                                      stroke={color}
                                      type='monotone'
                                  />,
                              ],
                    )}
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

const App = () => (
    <Layout
        description='東京大学新聞社 (東大新聞) が毎年新入生に対して行っている支持政党の調査の結果を経時的にまとめています。'
        title='東京大学新入生の政党支持 | hideo54 Lab'
    >
        <h1 className='typography-h1'>東京大学新入生の政党支持</h1>
        <Graph />
        <h2 className='typography-h2'>備考</h2>
        <ul className='typography-list'>
            <li>
                東京大学新聞社 (東大新聞)
                が毎年4月に新入生に対して行っている支持政党の調査の結果を経時的にまとめたものです。
            </li>
            <li>
                このページは、東大新聞側がこの経時的なデータを一箇所にまとめていないことを不便に感じたために作成したものです。しかし、私個人としては、このデータから語れることはそれほど多くないと考えており、さほど重要なものとは考えていません
                (変化を語るにも、1年に1度のデータでは不十分と感じます)。ただ、まとめて掲載することの意義のみを感じただけです。
            </li>
            <li>
                特に、
                <strong>
                    2020年〜2022年のデータを見るにあたっては注意が必要です
                </strong>
                。本調査は本来、新入生が入学手続きを行う集まりの際に実施されており、
                <strong>
                    新入生約3,000人のほぼ全員が回答する、非常に意義深い調査です
                </strong>
                。しかし、
                <strong>
                    2020年〜2022年は新型コロナウイルス流行のためオンライン化され、回答者数は数百人
                    (新入生の1, 2割程度) と激減し
                </strong>
                、母集団は「この調査にわざわざ回答する人」というバイアスがかかったものとなっています。
            </li>
        </ul>
        <h2 className='typography-h2'>ソース</h2>
        <ul className='typography-list'>
            {sources.map(({ year, title, url, note }) => (
                <li key={year}>
                    {year}年:{' '}
                    <IconAnchor href={url} RightIcon={IoOpenOutline}>
                        {title} | 東大新聞オンライン
                    </IconAnchor>
                    {note && ` (${note})`}
                </li>
            ))}
        </ul>
    </Layout>
);

export default App;
