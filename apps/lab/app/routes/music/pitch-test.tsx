import { useEffect, useRef, useState } from 'react';
import { IoMic } from 'react-icons/io5';
import Layout from '../../components/Layout';
import {
    getAudioContext,
    hzToMidiNumber,
    midiNumberToNoteName,
} from '../../lib/music';

type Measurement = {
    pitch: {
        pitch: number;
        pitchConfidence: number;
    };
    rms: {
        rms: number;
    };
};

const updateIntervalMs = 1000;

const App = () => {
    const [isListening, setIsListening] = useState(false);
    const [error, setError] = useState<string>();
    const [measurement, setMeasurement] = useState<Measurement>();
    const latestMeasurement = useRef<Measurement>(undefined);

    useEffect(() => {
        if (!isListening) return;
        const timer = setInterval(
            () => setMeasurement(latestMeasurement.current),
            updateIntervalMs,
        );
        return () => clearInterval(timer);
    }, [isListening]);

    const start = async () => {
        try {
            const context = getAudioContext();
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
                video: false,
            });
            await context.audioWorklet.addModule(
                '/lib/essentia-worklet-processor.js',
            );
            const workletNode = new AudioWorkletNode(
                context,
                'essentia-worklet-processor',
            );
            context.createMediaStreamSource(stream).connect(workletNode);
            workletNode.port.onmessage = (event: MessageEvent<Measurement>) => {
                latestMeasurement.current = event.data;
            };
            setIsListening(true);
        } catch (e) {
            setError(e instanceof Error ? e.message : String(e));
        }
    };

    const hz = measurement?.pitch.pitch;
    const confidence = measurement?.pitch.pitchConfidence;
    const db = measurement && 20 * Math.log10(measurement.rms.rms);

    return (
        <Layout
            description='マイクから入力された音の高さと音量を表示します。'
            title='Pitch Test | hideo54 Lab'
        >
            <h1 className='typography-h1'>Pitch Test</h1>
            <p className='typography-p'>
                マイクから入力された音の高さと音量を表示します。音声はブラウザ内で処理され、どこにも送信されません。
            </p>
            {isListening ? (
                <div className='my-8 text-center'>
                    <div className='font-extrabold text-7xl'>
                        {hz ? midiNumberToNoteName(hzToMidiNumber(hz)) : '--'}
                    </div>
                    <div className='stats mt-8'>
                        <div className='stat'>
                            <div className='stat-title'>周波数</div>
                            <div className='stat-value font-mono'>
                                {hz?.toFixed() ?? '---'}
                                <span className='ml-1 text-base'>Hz</span>
                            </div>
                        </div>
                        <div className='stat'>
                            <div className='stat-title'>信頼度</div>
                            <div className='stat-value font-mono'>
                                {confidence !== undefined
                                    ? (100 * confidence).toFixed()
                                    : '--'}
                                <span className='ml-1 text-base'>%</span>
                            </div>
                        </div>
                        <div className='stat'>
                            <div className='stat-title'>音量</div>
                            <div className='stat-value font-mono'>
                                {db?.toFixed() ?? '--'}
                                <span className='ml-1 text-base'>dB</span>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className='my-8 text-center'>
                    <button
                        className='btn btn-primary btn-lg'
                        onClick={start}
                        type='button'
                    >
                        <IoMic />
                        マイクを使って開始
                    </button>
                    {error && <p className='mt-4 text-error'>{error}</p>}
                </div>
            )}
        </Layout>
    );
};

export default App;
