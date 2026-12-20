import { index, type RouteConfig, route } from '@react-router/dev/routes';

export default [
    index('routes/index.tsx'),
    route('music/chord-practice', 'routes/music/chord-practice.tsx'),
    route('music/vocal-warmup', 'routes/music/vocal-warmup.tsx'),
    route('music/musescore-inspector', 'routes/music/musescore-inspector.tsx'),
    route('music/pitch-test', 'routes/music/pitch-test.tsx'),
    route('senkyo/san-2019-tokyo', 'routes/senkyo/san-2019-tokyo.tsx'),
    route('u-tokyo/newspapers', 'routes/u-tokyo/newspapers.tsx'),
    route(
        'u-tokyo/party-approval-rate',
        'routes/u-tokyo/party-approval-rate.tsx',
    ),
] satisfies RouteConfig;
