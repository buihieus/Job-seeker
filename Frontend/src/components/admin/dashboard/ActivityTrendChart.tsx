import { useState } from 'react';
import styles from '@/styles/dashboard.module.scss';

export interface ITrendPoint {
    dateKey: string;
    label: string;
    resumes: number;
    jobs: number;
}

interface IProps {
    data: ITrendPoint[];
    showResumes?: boolean;
}

const CHART_WIDTH = 640;
const CHART_HEIGHT = 210;
const PAD_TOP = 16;
const PAD_RIGHT = 14;
const PAD_BOTTOM = 28;
const PAD_LEFT = 32;

const ActivityTrendChart = ({ data, showResumes = true }: IProps) => {
    const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

    if (!data.length) {
        return null;
    }

    const plotW = CHART_WIDTH - PAD_LEFT - PAD_RIGHT;
    const plotH = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;

    const maxVal = Math.max(
        4,
        ...data.map((d) => Math.max(showResumes ? d.resumes : 0, d.jobs))
    );
    const yTicks = [0, Math.ceil(maxVal / 2), maxVal];

    const stepW = plotW / data.length;
    const barWidth = Math.max(6, Math.min(18, stepW * (showResumes ? 0.32 : 0.48)));

    const hovered = hoveredIdx !== null ? data[hoveredIdx] : null;

    return (
        <div className={styles['chart-wrapper']}>
            <div className={styles['chart-legend']}>
                {showResumes && (
                    <span className={styles['legend-item']}>
                        <span
                            className={styles['legend-swatch']}
                            style={{ background: '#2563eb' }}
                        />
                        Hồ sơ ứng tuyển
                    </span>
                )}
                <span className={styles['legend-item']}>
                    <span
                        className={styles['legend-swatch']}
                        style={{ background: '#10b981' }}
                    />
                    Tin tuyển dụng mới
                </span>
            </div>

            {hovered && (
                <div className={styles['chart-tooltip']}>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>
                        Ngày {hovered.label}
                    </div>
                    {showResumes && (
                        <div style={{ color: '#93c5fd' }}>
                            Hồ sơ: <strong>{hovered.resumes}</strong>
                        </div>
                    )}
                    <div style={{ color: '#6ee7b7' }}>
                        Tin tuyển dụng: <strong>{hovered.jobs}</strong>
                    </div>
                </div>
            )}

            <svg
                viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
                style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
                role="img"
                aria-label="Biểu đồ xu hướng hồ sơ và tin tuyển dụng"
            >
                <defs>
                    <linearGradient id="resumeBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#1d4ed8" />
                    </linearGradient>
                    <linearGradient id="jobBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#34d399" />
                        <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                </defs>

                {yTicks.map((tick) => {
                    const y = PAD_TOP + plotH - (tick / maxVal) * plotH;
                    return (
                        <g key={tick}>
                            <line
                                x1={PAD_LEFT}
                                y1={y}
                                x2={CHART_WIDTH - PAD_RIGHT}
                                y2={y}
                                stroke="#e2e8f0"
                                strokeDasharray={tick === 0 ? undefined : '4 4'}
                                strokeWidth={1}
                            />
                            <text
                                x={PAD_LEFT - 8}
                                y={y + 4}
                                textAnchor="end"
                                fontSize={11}
                                fill="#94a3b8"
                            >
                                {tick}
                            </text>
                        </g>
                    );
                })}

                {data.map((point, idx) => {
                    const groupX = PAD_LEFT + idx * stepW;
                    const centerX = groupX + stepW / 2;
                    const isHovered = hoveredIdx === idx;

                    const resumeH = showResumes ? (point.resumes / maxVal) * plotH : 0;
                    const jobH = (point.jobs / maxVal) * plotH;

                    const resumeX = showResumes ? centerX - barWidth - 2 : centerX;
                    const jobX = showResumes ? centerX + 2 : centerX - barWidth / 2;

                    const showLabel =
                        data.length <= 7 || idx % 2 === 0 || idx === data.length - 1;

                    return (
                        <g
                            key={point.dateKey}
                            onMouseEnter={() => setHoveredIdx(idx)}
                            onMouseLeave={() => setHoveredIdx(null)}
                            style={{ cursor: 'pointer' }}
                        >
                            <rect
                                x={groupX + 2}
                                y={PAD_TOP}
                                width={Math.max(stepW - 4, 8)}
                                height={plotH}
                                rx={6}
                                fill={isHovered ? '#f1f5f9' : 'transparent'}
                            />

                            {showResumes && (
                                <rect
                                    x={resumeX}
                                    y={PAD_TOP + plotH - resumeH}
                                    width={barWidth}
                                    height={Math.max(resumeH, point.resumes > 0 ? 4 : 0)}
                                    rx={4}
                                    fill="url(#resumeBarGrad)"
                                    opacity={hoveredIdx !== null && !isHovered ? 0.55 : 1}
                                />
                            )}

                            <rect
                                x={jobX}
                                y={PAD_TOP + plotH - jobH}
                                width={barWidth}
                                height={Math.max(jobH, point.jobs > 0 ? 4 : 0)}
                                rx={4}
                                fill="url(#jobBarGrad)"
                                opacity={hoveredIdx !== null && !isHovered ? 0.55 : 1}
                            />

                            {showLabel && (
                                <text
                                    x={centerX}
                                    y={CHART_HEIGHT - 6}
                                    textAnchor="middle"
                                    fontSize={11}
                                    fontWeight={isHovered ? 600 : 400}
                                    fill={isHovered ? '#0f172a' : '#64748b'}
                                >
                                    {point.label}
                                </text>
                            )}
                        </g>
                    );
                })}
            </svg>
        </div>
    );
};

export default ActivityTrendChart;

