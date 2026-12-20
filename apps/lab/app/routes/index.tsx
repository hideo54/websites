import { IconSpan } from '@hideo54/ui/components/iconTools';
import { IoChevronForward, IoFlask, IoOpenOutline } from 'react-icons/io5';
import { Link } from 'react-router';
import Layout from '../components/Layout';

const tools = [
    {
        description: 'MuseScore 楽譜ファイルを読み取り、詳細を表示します。',
        path: '/music/musescore-inspector',
        title: 'MuseScore Inspector',
    },
    {
        description: '基準音を選ぶと、その音と、3度・5度上の音を再生できます。',
        path: '/music/chord-practice',
        title: '和音練習くん',
    },
    {
        description:
            '「まめまめまめまめま〜」の発声練習を、半音ずつ上げながら再生します。',
        path: '/music/vocal-warmup',
        title: '発声練習くん',
    },
    {
        description: 'マイクから入力された音の高さと音量を表示します。',
        path: '/music/pitch-test',
        title: 'Pitch Test',
    },
    {
        description:
            '東京大学新聞社 (東大新聞) が毎年新入生に対して行っている支持政党の調査の結果を経時的にまとめています。',
        path: '/u-tokyo/party-approval-rate',
        title: '東京大学新入生の政党支持',
    },
    {
        description:
            '東京大学附属図書館が所蔵しているすべての新聞のリストを見やすくまとめています。急に地方紙や業界紙を読みたくなったときなどに便利です。',
        path: '/u-tokyo/newspapers',
        title: '東京大学附属図書館 新聞所蔵リスト',
    },
    {
        description:
            'ひとくちに東京都と言っても、地区ごとにみると、その投票傾向は少しずつ違っています。2019年に行われた参院選の開票結果を使って、その傾向をヴィジュアライズしています。',
        path: '/senkyo/san-2019-tokyo',
        title: '2019年参院選における東京都の地区別投票傾向',
    },
    {
        description:
            '「一票の格差」是正のための議員定数配分で使われる「アダムズ方式」のシミュレータです。選挙ウォッチに移動しました。',
        path: 'https://senkyo.watch/tools/adams-simulator',
        title: 'アダムズ方式シミュレータ',
    },
];

const Tool = ({
    title,
    description,
    path,
}: {
    title: string;
    description: string;
    path: string;
}) => {
    const isExternal = path.startsWith('https://');
    const content = (
        <section>
            <h2 className='typography-h2 text-primary mt-0'>
                <IconSpan
                    RightIcon={isExternal ? IoOpenOutline : IoChevronForward}
                >
                    {title}
                </IconSpan>
            </h2>
            <p className='typography-p mb-0'>{description}</p>
        </section>
    );
    const className =
        'my-8 block rounded-xl border border-base-300 p-8 text-base-content transition hover:border-primary hover:no-underline';
    return isExternal ? (
        <a
            className={className}
            href={path}
            rel='noreferrer noopener'
            target='_blank'
        >
            {content}
        </a>
    ) : (
        <Link className={className} to={path}>
            {content}
        </Link>
    );
};

const App = () => (
    <Layout showNavbar={false}>
        <header className='my-12 text-center'>
            <IoFlask className='text-primary mx-auto' size={64} />
            <h1 className='typography-h1 mt-4'>hideo54 Lab</h1>
            <p className='typography-p'>
                単独でリリースするほどでもない小さな制作物を公開しています。
            </p>
        </header>
        {tools.map(tool => (
            <Tool key={tool.path} {...tool} />
        ))}
    </Layout>
);

export default App;
