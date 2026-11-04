import { IconAnchor } from '@hideo54/ui/components/iconTools';
import clsx from 'clsx';
import { useState } from 'react';
import {
    IoInformationCircleOutline,
    IoLocationOutline,
    IoNewspaperOutline,
    IoOpenOutline,
} from 'react-icons/io5';
import newspapers from '../../../data/u-tokyo-lib-newspapers.json';
import Layout from '../../components/Layout';

const campuses = ['本郷', '弥生', '駒場', '柏', '白金台'] as const;

type Campus = (typeof campuses)[number];

const campusColors: Record<Campus, string> = {
    弥生: 'bg-[#4e342e] text-white',
    本郷: 'bg-[#ff8f00] text-white',
    柏: 'bg-[#2e7d32] text-white',
    白金台: 'bg-[#bdbdbd] text-black',
    駒場: 'bg-[#0d47a1] text-white',
};

const countryEmojis: Record<string, string> = {
    China: '🇨🇳',
    France: '🇫🇷',
    Germany: '🇩🇪',
    Japan: '🇯🇵',
    Korea: '🇰🇷',
    Myanma: '🇲🇲',
    Taiwan: '🇹🇼',
    UK: '🇬🇧',
    USA: '🇺🇸',
};

const locations: {
    name: string;
    pageUrl: string;
    mapUrl: string;
    campus: Campus;
}[] = [
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_00_07_j.html',
        name: '総合図書館',
        pageUrl: 'https://www.lib.u-tokyo.ac.jp/ja/library/general',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_01_03_j.html',
        name: '法学部研究室図書室',
        pageUrl: 'https://www.lib.j.u-tokyo.ac.jp/',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_02_01_j.html',
        name: '医学図書館',
        pageUrl: 'https://www.lib.m.u-tokyo.ac.jp/',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_04_02_j.html',
        name: '工学・情報理工学図書館 工1号館図書室A(社会基盤学)',
        pageUrl: 'https://library.t.u-tokyo.ac.jp/eng1a.php',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_04_03_j.html',
        name: '工学・情報理工学図書館 工2号館図書室',
        pageUrl: 'https://library.t.u-tokyo.ac.jp/eng2.php',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_04_04_j.html',
        name: '工学・情報理工学図書館 工3号館図書室(システム創成学、技術経営戦略学)',
        pageUrl: 'https://library.t.u-tokyo.ac.jp/eng3.php',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_04_04_j.html',
        name: '工学・情報理工学図書館　工5号館図書室（化学・生命系）',
        pageUrl: 'https://library.t.u-tokyo.ac.jp/eng5.php',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_04_08_j.html',
        name: '工学・情報理工学図書館　工7号館図書室（航空宇宙工学）',
        pageUrl: 'https://library.t.u-tokyo.ac.jp/eng7.php',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_04_15_j.html',
        name: '工学・情報理工学図書館 工14号館図書室（都市工学）',
        pageUrl: 'https://library.t.u-tokyo.ac.jp/eng14.php',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.l.u-tokyo.ac.jp/lib/access.html',
        name: '大学院人文社会系研究科・文学部図書室',
        pageUrl: 'https://www.l.u-tokyo.ac.jp/lib/index.html',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_01_02_j.html',
        name: '大学院人文社会系研究科インド哲学仏教学研究室',
        pageUrl: 'http://www.l.u-tokyo.ac.jp/intetsu/',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_01_02_j.html',
        name: '大学院人文社会系研究科・文学部宗教学・宗教史学研究室',
        pageUrl: 'http://www.l.u-tokyo.ac.jp/religion/',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_05_03_j.html',
        name: '大学院人文社会系研究科・文学部英語英米文学研究室',
        pageUrl: 'http://www.l.u-tokyo.ac.jp/english/',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_05_03_j.html',
        name: '大学院人文社会系研究科・文学部ドイツ語ドイツ文学研究室',
        pageUrl: 'http://www.l.u-tokyo.ac.jp/dokubun/index.html',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_05_03_j.html',
        name: '大学院人文社会系研究科・文学部フランス語フランス文学研究室',
        pageUrl: 'http://www.l.u-tokyo.ac.jp/futsubun/',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_06_01_j.html',
        name: '理学図書館',
        pageUrl: 'https://www.lib.u-tokyo.ac.jp/ja/library/science',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_08_02_j.html',
        name: '経済学図書館',
        pageUrl: 'http://www.lib.e.u-tokyo.ac.jp/',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_09_01_j.html',
        name: '教育学部図書室',
        pageUrl: 'https://ikuto.p.u-tokyo.ac.jp/',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_10_03_j.html',
        name: '薬学図書館',
        pageUrl: 'https://www.lib.f.u-tokyo.ac.jp/',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_14_01_j.html',
        name: '情報学環・学際情報学府図書室',
        pageUrl: 'https://www.lib.iii.u-tokyo.ac.jp/index.html',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_14_01_j.html',
        name: '情報学環附属社会情報研究資料センター',
        pageUrl: 'https://www.center.iii.u-tokyo.ac.jp/',
    },
    {
        campus: '本郷',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_12_02_j.html',
        name: '東洋文化研究所図書室',
        pageUrl: 'https://www.ioc.u-tokyo.ac.jp/~library/',
    },
    {
        campus: '弥生',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_07_07_j.html',
        name: '農学生命科学図書館',
        pageUrl:
            'https://www.lib.u-tokyo.ac.jp/ja/library/contents/guide/agricultural_lifesciences',
    },
    {
        campus: '弥生',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam01_12_06_j.html',
        name: '地震研究所図書室',
        pageUrl: 'https://www.eri.u-tokyo.ac.jp/tosho/',
    },
    {
        campus: '駒場',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam02_01_25_j.html',
        name: '駒場図書館',
        pageUrl: 'https://www.lib.u-tokyo.ac.jp/ja/library/komaba',
    },
    {
        campus: '駒場',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam02_01_13_j.html',
        name: '大学院総合文化研究科附属アメリカ大平洋地域研究センター',
        pageUrl: 'http://www.cpas.c.u-tokyo.ac.jp/lib/',
    },
    {
        campus: '駒場',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam02_04_14_j.html',
        name: '生産技術研究所図書室',
        pageUrl: 'http://www.iis.u-tokyo.ac.jp/~tosho/index.html',
    },
    {
        campus: '駒場',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam02_03_03_j.html',
        name: '先端科学技術研究センタ－図書室',
        pageUrl: 'https://www.rcast.u-tokyo.ac.jp/ja/library_index.html',
    },
    {
        campus: '柏',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam03_04_04_j.html',
        name: '柏図書館',
        pageUrl: 'https://www.lib.u-tokyo.ac.jp/ja/library/kashiwa',
    },
    {
        campus: '柏',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam03_02_01_j.html',
        name: '宇宙線研究所図書室',
        pageUrl: 'https://www.icrr.u-tokyo.ac.jp/lib/lib_hp.html',
    },
    {
        campus: '柏',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam03_03_04_j.html',
        name: '物性研究所図書室',
        pageUrl: 'https://www.issp.u-tokyo.ac.jp/labs/tosyo/',
    },
    {
        campus: '白金台',
        mapUrl: 'https://www.u-tokyo.ac.jp/campusmap/cam04_01_08_j.html',
        name: '医科学研究所図書室',
        pageUrl: 'https://www.ims.u-tokyo.ac.jp/library/',
    },
];

const App = () => {
    const [searchWord, setSearchWord] = useState('');
    const [selectedCampuses, setSelectedCampuses] = useState<Campus[]>([
        ...campuses,
    ]);
    const papers = newspapers
        .map(paper => ({
            ...paper,
            location: locations.find(l => l.name === paper.部局名),
        }))
        .filter(
            paper =>
                paper.location &&
                selectedCampuses.includes(paper.location.campus) &&
                paper.新聞名
                    .toLocaleLowerCase()
                    .includes(searchWord.toLocaleLowerCase()),
        );
    return (
        <Layout
            description='東京大学附属図書館が所蔵しているすべての新聞のリストを見やすくまとめています。急に地方紙や業界紙を読みたくなったときなどに便利です。'
            title='東京大学附属図書館 新聞所蔵リスト | hideo54 Lab'
        >
            <h1 className='typography-h1'>東京大学附属図書館 新聞所蔵リスト</h1>
            <p className='typography-p'>
                東京大学附属図書館が所蔵しているすべての新聞のリストを見やすくまとめています。急に地方紙や業界紙を読みたくなったときなどに便利です。
            </p>
            <div className='my-6 flex flex-col gap-4'>
                <input
                    className='input w-full max-w-sm'
                    onChange={e => setSearchWord(e.target.value)}
                    placeholder='新聞名で検索'
                    type='search'
                    value={searchWord}
                />
                <div className='flex flex-wrap gap-x-4 gap-y-2'>
                    {campuses.map(campus => (
                        <label className='label' key={campus}>
                            <input
                                checked={selectedCampuses.includes(campus)}
                                className='checkbox checkbox-primary checkbox-sm'
                                onChange={e =>
                                    setSelectedCampuses(
                                        e.target.checked
                                            ? [...selectedCampuses, campus]
                                            : selectedCampuses.filter(
                                                  c => c !== campus,
                                              ),
                                    )
                                }
                                type='checkbox'
                            />
                            {campus}
                        </label>
                    ))}
                </div>
                <div>{papers.length} 件</div>
            </div>
            <section className='grid gap-4 sm:grid-cols-2'>
                {papers.map((paper, i) => (
                    <div className='card card-border card-sm' key={i}>
                        <div className='card-body text-base'>
                            <div>
                                {countryEmojis[paper.発行国]} {paper.発行国}
                            </div>
                            <h2 className='card-title text-xl'>
                                <IoNewspaperOutline className='shrink-0' />
                                {paper.新聞名}
                            </h2>
                            <div>
                                {paper.location && (
                                    <span
                                        className={clsx(
                                            'badge mr-2 border-0',
                                            campusColors[paper.location.campus],
                                        )}
                                    >
                                        {paper.location.campus}
                                    </span>
                                )}
                                {paper.部局名}
                            </div>
                            {paper.location && (
                                <div className='flex flex-wrap gap-x-4'>
                                    <IconAnchor
                                        href={paper.location.pageUrl}
                                        LeftIcon={IoInformationCircleOutline}
                                    >
                                        Webサイト
                                    </IconAnchor>
                                    <IconAnchor
                                        href={paper.location.mapUrl}
                                        LeftIcon={IoLocationOutline}
                                    >
                                        キャンパスマップ
                                    </IconAnchor>
                                </div>
                            )}
                            <div>
                                <div>原紙保存期間: {paper.原紙保存期間}</div>
                                {paper.縮刷版保存期間 !== '-' && (
                                    <div>
                                        縮刷版保存期間: {paper.縮刷版保存期間}
                                    </div>
                                )}
                                {paper.備考 && (
                                    <div className='text-base-content/70'>
                                        {paper.備考}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </section>
            <h2 className='typography-h2'>出典</h2>
            <p className='typography-p'>
                <IconAnchor
                    href='https://www.lib.u-tokyo.ac.jp/ja/library/contents/newspaper'
                    RightIcon={IoOpenOutline}
                >
                    東京大学附属図書館 新聞所蔵リスト | 東京大学附属図書館
                </IconAnchor>{' '}
                (2022年6月10日更新版を使用)
            </p>
        </Layout>
    );
};

export default App;
