import { useState } from 'react';
import styles from '@/styles/dashboard.module.scss';

export interface IDonutSegment {
    key: string;
    label: string;
    value: number;
    color: string;
}

interface IProps {
    segments: IDonutSegment[];
    centerLabel: string;
}

const SIZE = 156;
const STROKE_WIDTH = 22;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const DistributionDonut = ({ segments, centerLabel }: IProps) => {
    const [activeKey, setActiveKey] = useState<string | null>(null);

    const total = segments.reduce((sum, s) => sum + s.value, 0);
    const nonZeroSegments = segments.filter((s) => s.value > 0);

    let accumulated = 0;

    return (
        <div className={styles['donut-container']}>
            <svg
                width={SIZE}
                height={SIZE}
                viewBox={`0 0 ${SIZE} ${SIZE}`}
                style={{ flexShrink: 0 }}
                role="img"
                aria-label={centerLabel}
            >
                <circle
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={RADIUS}
                    fill="none"
                    stroke="#f1f5f9"
                    strokeWidth={STROKE_WIDTH}
                />

                {total > 0 &&
                    nonZeroSegments.map((seg) => {
                        const fraction = seg.value / total;
                        const dashLength = fraction * CIRCUMFERENCE;
                        const dashOffset = -accumulated * CIRCUMFERENCE;
                        accumulated += fraction;

                        const isDimmed = activeKey !== null && activeKey !== seg.key;

                        return (
                            <circle
                                key={seg.key}
                                cx={SIZE / 2}
                                cy={SIZE / 2}
                                r={RADIUS}
                                fill="none"
                                stroke={seg.color}
                                strokeWidth={activeKey === seg.key ? STROKE_WIDTH + 3 : STROKE_WIDTH}
                                strokeDasharray={`${Math.max(dashLength - 2, 1)} ${CIRCUMFERENCE}`}
                                strokeDashoffset={dashOffset}
                                transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
                                style={{
                                    transition: 'all 0.2s ease',
                                    opacity: isDimmed ? 0.35 : 1,
                                    cursor: 'pointer',
                                }}
                                onMouseEnter={() => setActiveKey(seg.key)}
                                onMouseLeave={() => setActiveKey(null)}
                            />
                        );
                    })}

                <text
                    x="50%"
                    y="47%"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={24}
                    fontWeight={700}
                    fill="#0f172a"
                >
                    {activeKey
                        ? segments.find((s) => s.key === activeKey)?.value ?? total
                        : total}
                </text>
                <text
                    x="50%"
                    y="64%"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={11.5}
                    fontWeight={500}
                    fill="#64748b"
                >
                    {activeKey
                        ? segments.find((s) => s.key === activeKey)?.label ?? centerLabel
                        : centerLabel}
                </text>
            </svg>

            <div className={styles['donut-legend-list']}>
                {segments.map((seg) => {
                    const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
                    return (
                        <div
                            key={seg.key}
                            className={styles['donut-legend-row']}
                            onMouseEnter={() => setActiveKey(seg.key)}
                            onMouseLeave={() => setActiveKey(null)}
                        >
                            <span className={styles['donut-legend-left']}>
                                <span
                                    className={styles['pipeline-dot']}
                                    style={{ background: seg.color }}
                                />
                                {seg.label}
                            </span>
                            <span className={styles['donut-legend-right']}>
                                <strong style={{ color: '#0f172a' }}>{seg.value}</strong>
                                <span style={{ color: '#94a3b8', fontSize: 12 }}>({pct}%)</span>
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default DistributionDonut;

