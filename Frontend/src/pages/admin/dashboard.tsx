import { useCallback, useEffect, useMemo, useState } from 'react';
import {
    Avatar,
    Badge,
    Button,
    Card,
    Col,
    Empty,
    Progress,
    Row,
    Segmented,
    Skeleton,
    Space,
    Statistic,
    Tag,
    Tooltip,
    Typography,
} from 'antd';
import {
    ArrowRightOutlined,
    BankOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    FileTextOutlined,
    FireOutlined,
    PlusOutlined,
    ReloadOutlined,
    SafetyCertificateOutlined,
    ScheduleOutlined,
    TeamOutlined,
    UserOutlined,
} from '@ant-design/icons';
import CountUp from 'react-countup';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import {
    callFetchCompany,
    callFetchJob,
    callFetchResume,
    callFetchUser,
} from '@/config/api';
import { ALL_PERMISSIONS } from '@/config/permissions';
import { getLocationName } from '@/config/utils';
import { useAppSelector } from '@/redux/hooks';
import { ICompany, IJob, IResume, IUser } from '@/types/backend';
import ActivityTrendChart, {
    ITrendPoint,
} from '@/components/admin/dashboard/ActivityTrendChart';
import DistributionDonut, {
    IDonutSegment,
} from '@/components/admin/dashboard/DistributionDonut';
import styles from '@/styles/dashboard.module.scss';

const { Text } = Typography;

interface IPermissionCheck {
    method: string;
    apiPath: string;
    module: string;
}

const RESUME_STATUS_META: Record<
    string,
    { label: string; color: string; tagColor: string }
> = {
    PENDING: { label: 'Chờ duyệt', color: '#f59e0b', tagColor: 'gold' },
    REVIEWING: { label: 'Đang xem xét', color: '#3b82f6', tagColor: 'processing' },
    APPROVED: { label: 'Đã duyệt', color: '#10b981', tagColor: 'success' },
    REJECTED: { label: 'Từ chối', color: '#ef4444', tagColor: 'error' },
};

const LEVEL_COLORS: Record<string, string> = {
    INTERN: '#38bdf8',
    FRESHER: '#10b981',
    JUNIOR: '#3b82f6',
    MIDDLE: '#8b5cf6',
    SENIOR: '#f59e0b',
};

const LOCATION_COLORS: Record<string, string> = {
    HANOI: '#2563eb',
    HOCHIMINH: '#10b981',
    DANANG: '#8b5cf6',
    OTHER: '#f59e0b',
    ALL: '#06b6d4',
};

const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Chào buổi sáng';
    if (hour < 18) return 'Chào buổi chiều';
    return 'Chào buổi tối';
};

const formatSalary = (salary?: number) => {
    if (!salary) return 'Thỏa thuận';
    return `${salary.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')} đ`;
};

const DashboardPage = () => {
    const navigate = useNavigate();
    const user = useAppSelector((state) => state.account.user);
    const permissions = user?.permissions || [];

    const hasPermission = useCallback(
        (perm: IPermissionCheck) =>
            permissions.some(
                (item) =>
                    item.apiPath === perm.apiPath &&
                    item.method === perm.method &&
                    item.module === perm.module
            ),
        [permissions]
    );

    const canViewJobs = hasPermission(ALL_PERMISSIONS.JOBS.GET_PAGINATE);
    const canCreateJob = hasPermission(ALL_PERMISSIONS.JOBS.CREATE);
    const canViewCompanies = hasPermission(ALL_PERMISSIONS.COMPANIES.GET_PAGINATE);
    const canViewResumes = hasPermission(ALL_PERMISSIONS.RESUMES.GET_PAGINATE);
    const canViewUsers = hasPermission(ALL_PERMISSIONS.USERS.GET_PAGINATE);
    const canViewRoles = hasPermission(ALL_PERMISSIONS.ROLES.GET_PAGINATE);

    const [loading, setLoading] = useState<boolean>(true);
    const [lastSyncedAt, setLastSyncedAt] = useState<string>('');
    const [trendRange, setTrendRange] = useState<7 | 14>(7);
    const [distributionMode, setDistributionMode] = useState<'level' | 'location'>('level');

    const [jobs, setJobs] = useState<IJob[]>([]);
    const [totalJobs, setTotalJobs] = useState<number>(0);

    const [companies, setCompanies] = useState<ICompany[]>([]);
    const [totalCompanies, setTotalCompanies] = useState<number>(0);

    const [resumes, setResumes] = useState<IResume[]>([]);
    const [totalResumes, setTotalResumes] = useState<number>(0);

    const [users, setUsers] = useState<IUser[]>([]);
    const [totalUsers, setTotalUsers] = useState<number>(0);

    const fetchDashboardData = useCallback(async () => {
        setLoading(true);
        try {
            const [jobsRes, companiesRes, resumesRes, usersRes] = await Promise.allSettled([
                callFetchJob('current=1&pageSize=100&sort=-createdAt'),
                callFetchCompany('current=1&pageSize=50&sort=-createdAt'),
                canViewResumes
                    ? callFetchResume(
                        'current=1&pageSize=100&sort=-createdAt&populate=companyId,jobId&fields=companyId._id,companyId.name,companyId.logo,jobId._id,jobId.name'
                    )
                    : Promise.resolve(null),
                canViewUsers
                    ? callFetchUser('current=1&pageSize=50&sort=-createdAt')
                    : Promise.resolve(null),
            ]);

            if (jobsRes.status === 'fulfilled' && jobsRes.value?.data) {
                setJobs(jobsRes.value.data.result || []);
                setTotalJobs(jobsRes.value.data.meta?.total ?? 0);
            }

            if (companiesRes.status === 'fulfilled' && companiesRes.value?.data) {
                setCompanies(companiesRes.value.data.result || []);
                setTotalCompanies(companiesRes.value.data.meta?.total ?? 0);
            }

            if (resumesRes.status === 'fulfilled' && resumesRes.value?.data) {
                setResumes(resumesRes.value.data.result || []);
                setTotalResumes(resumesRes.value.data.meta?.total ?? 0);
            } else {
                setResumes([]);
                setTotalResumes(0);
            }

            if (usersRes.status === 'fulfilled' && usersRes.value?.data) {
                setUsers(usersRes.value.data.result || []);
                setTotalUsers(usersRes.value.data.meta?.total ?? 0);
            } else {
                setUsers([]);
                setTotalUsers(0);
            }

            setLastSyncedAt(dayjs().format('HH:mm:ss'));
        } finally {
            setLoading(false);
        }
    }, [canViewResumes, canViewUsers]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const statFormatter = (value: number | string) => (
        <CountUp end={Number(value)} separator="," duration={0.8} />
    );

    // Aggregate job metrics
    const jobMetrics = useMemo(() => {
        let activeCount = 0;
        let totalPositions = 0;
        const levelCounts: Record<string, number> = {
            INTERN: 0,
            FRESHER: 0,
            JUNIOR: 0,
            MIDDLE: 0,
            SENIOR: 0,
        };
        const locationCounts: Record<string, number> = {};
        const skillCounts: Record<string, number> = {};

        jobs.forEach((job) => {
            if (job.isActive) activeCount += 1;
            totalPositions += Number(job.quantity || 0);

            if (job.level) {
                levelCounts[job.level] = (levelCounts[job.level] || 0) + 1;
            }
            if (job.location) {
                locationCounts[job.location] = (locationCounts[job.location] || 0) + 1;
            }
            if (Array.isArray(job.skills)) {
                job.skills.forEach((skill) => {
                    const clean = skill.trim();
                    if (clean) {
                        skillCounts[clean] = (skillCounts[clean] || 0) + 1;
                    }
                });
            }
        });

        const topSkills = Object.entries(skillCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);

        return {
            activeCount,
            inactiveCount: Math.max(jobs.length - activeCount, 0),
            totalPositions,
            levelCounts,
            locationCounts,
            topSkills,
        };
    }, [jobs]);

    // Aggregate resume pipeline
    const resumePipeline = useMemo(() => {
        const counts: Record<string, number> = {
            PENDING: 0,
            REVIEWING: 0,
            APPROVED: 0,
            REJECTED: 0,
        };

        resumes.forEach((item) => {
            const st = (item.status || 'PENDING').toUpperCase();
            counts[st] = (counts[st] || 0) + 1;
        });

        const sampleTotal = resumes.length;
        const approvalRate =
            sampleTotal > 0 ? Math.round((counts.APPROVED / sampleTotal) * 100) : 0;

        return {
            counts,
            sampleTotal,
            approvalRate,
        };
    }, [resumes]);

    // Activity trend over last 7 / 14 days
    const trendData: ITrendPoint[] = useMemo(() => {
        const resumeMap: Record<string, number> = {};
        const jobMap: Record<string, number> = {};

        resumes.forEach((r) => {
            if (r.createdAt) {
                const key = dayjs(r.createdAt).format('YYYY-MM-DD');
                resumeMap[key] = (resumeMap[key] || 0) + 1;
            }
        });

        jobs.forEach((j) => {
            if (j.createdAt) {
                const key = dayjs(j.createdAt).format('YYYY-MM-DD');
                jobMap[key] = (jobMap[key] || 0) + 1;
            }
        });

        const points: ITrendPoint[] = [];
        for (let i = trendRange - 1; i >= 0; i -= 1) {
            const d = dayjs().subtract(i, 'day');
            const key = d.format('YYYY-MM-DD');
            points.push({
                dateKey: key,
                label: d.format('DD/MM'),
                resumes: resumeMap[key] || 0,
                jobs: jobMap[key] || 0,
            });
        }
        return points;
    }, [resumes, jobs, trendRange]);

    const donutSegments: IDonutSegment[] = useMemo(() => {
        if (distributionMode === 'level') {
            return Object.entries(jobMetrics.levelCounts).map(([key, value]) => ({
                key,
                label: key,
                value,
                color: LEVEL_COLORS[key] || '#64748b',
            }));
        }

        return Object.entries(jobMetrics.locationCounts).map(([key, value]) => ({
            key,
            label: getLocationName(key) !== 'unknown' ? getLocationName(key) : key,
            value,
            color: LOCATION_COLORS[key] || '#64748b',
        }));
    }, [distributionMode, jobMetrics]);

    const maxSkillCount = jobMetrics.topSkills[0]?.[1] || 1;

    return (
        <div className={styles['dashboard-container']}>
            {/* Hero Welcome Banner */}
            <section className={styles['hero-banner']}>
                <div className={styles['hero-content']}>
                    <div className={styles['hero-eyebrow']}>
                        <span>Recruitment Control Center</span>
                        {user?.role?.name && (
                            <span className={styles['hero-role-pill']}>
                                <SafetyCertificateOutlined style={{ marginRight: 4 }} />
                                {user.role.name}
                            </span>
                        )}
                    </div>
                    <h1 className={styles['hero-title']}>
                        {getGreeting()}, {user?.name || 'Administrator'}
                    </h1>
                    <p className={styles['hero-subtitle']}>
                        Theo dõi hiệu suất tuyển dụng, hồ sơ ứng viên và tin đăng nổi bật trong hệ thống.
                        {lastSyncedAt && (
                            <span style={{ marginLeft: 8, opacity: 0.85 }}>
                                • Cập nhật lúc {lastSyncedAt}
                            </span>
                        )}
                    </p>
                </div>

                <div className={styles['hero-actions']}>
                    <Button
                        icon={<ReloadOutlined spin={loading} />}
                        onClick={fetchDashboardData}
                        className={styles['hero-btn-ghost']}
                    >
                        Làm mới
                    </Button>
                    {canViewResumes && (
                        <Button
                            icon={<FileTextOutlined />}
                            onClick={() => navigate('/admin/resume')}
                            className={styles['hero-btn-ghost']}
                        >
                            Duyệt hồ sơ
                            {resumePipeline.counts.PENDING > 0 && (
                                <Badge
                                    count={resumePipeline.counts.PENDING}
                                    size="small"
                                    style={{ marginLeft: 6, backgroundColor: '#f59e0b' }}
                                />
                            )}
                        </Button>
                    )}
                    {canCreateJob && (
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            onClick={() => navigate('/admin/job/upsert')}
                        >
                            Đăng tin mới
                        </Button>
                    )}
                </div>
            </section>

            {/* KPI Cards */}
            <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} lg={6}>
                    <Card
                        className={styles['kpi-card']}
                        onClick={() => canViewJobs && navigate('/admin/job')}
                    >
                        <div className={styles['kpi-header']}>
                            <div className={styles['kpi-stat']}>
                                <Statistic
                                    title="Tổng tin tuyển dụng"
                                    value={totalJobs}
                                    formatter={statFormatter}
                                    loading={loading}
                                />
                            </div>
                            <div
                                className={styles['kpi-icon-box']}
                                style={{ background: '#eff6ff', color: '#2563eb' }}
                            >
                                <ScheduleOutlined />
                            </div>
                        </div>
                        <div className={styles['kpi-footer']}>
                            <span>
                                Đang mở:{' '}
                                <span className={styles['kpi-highlight']} style={{ color: '#059669' }}>
                                    {jobMetrics.activeCount}
                                </span>
                            </span>
                            <span>{jobMetrics.totalPositions} vị trí</span>
                        </div>
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card
                        className={styles['kpi-card']}
                        onClick={() => canViewResumes && navigate('/admin/resume')}
                    >
                        <div className={styles['kpi-header']}>
                            <div className={styles['kpi-stat']}>
                                <Statistic
                                    title="Hồ sơ ứng tuyển"
                                    value={canViewResumes ? totalResumes : 0}
                                    formatter={statFormatter}
                                    loading={loading}
                                />
                            </div>
                            <div
                                className={styles['kpi-icon-box']}
                                style={{ background: '#ecfdf5', color: '#059669' }}
                            >
                                <FileTextOutlined />
                            </div>
                        </div>
                        <div className={styles['kpi-footer']}>
                            {canViewResumes ? (
                                <>
                                    <span>
                                        Chờ duyệt:{' '}
                                        <span
                                            className={styles['kpi-highlight']}
                                            style={{
                                                color:
                                                    resumePipeline.counts.PENDING > 0
                                                        ? '#d97706'
                                                        : '#0f172a',
                                            }}
                                        >
                                            {resumePipeline.counts.PENDING}
                                        </span>
                                    </span>
                                    <span>Tỉ lệ duyệt {resumePipeline.approvalRate}%</span>
                                </>
                            ) : (
                                <span>Không có quyền xem hồ sơ</span>
                            )}
                        </div>
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card
                        className={styles['kpi-card']}
                        onClick={() => canViewCompanies && navigate('/admin/company')}
                    >
                        <div className={styles['kpi-header']}>
                            <div className={styles['kpi-stat']}>
                                <Statistic
                                    title="Doanh nghiệp đối tác"
                                    value={totalCompanies}
                                    formatter={statFormatter}
                                    loading={loading}
                                />
                            </div>
                            <div
                                className={styles['kpi-icon-box']}
                                style={{ background: '#f5f3ff', color: '#7c3aed' }}
                            >
                                <BankOutlined />
                            </div>
                        </div>
                        <div className={styles['kpi-footer']}>
                            <span>Nhà tuyển dụng trên sàn</span>
                            <span className={styles['kpi-highlight']}>
                                {companies.length} đã tải
                            </span>
                        </div>
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card
                        className={styles['kpi-card']}
                        onClick={() => canViewUsers && navigate('/admin/user')}
                    >
                        <div className={styles['kpi-header']}>
                            <div className={styles['kpi-stat']}>
                                <Statistic
                                    title="Tài khoản hệ thống"
                                    value={canViewUsers ? totalUsers : 0}
                                    formatter={statFormatter}
                                    loading={loading}
                                />
                            </div>
                            <div
                                className={styles['kpi-icon-box']}
                                style={{ background: '#fff7ed', color: '#ea580c' }}
                            >
                                <TeamOutlined />
                            </div>
                        </div>
                        <div className={styles['kpi-footer']}>
                            {canViewUsers ? (
                                <>
                                    <span>Thành viên đã đăng ký</span>
                                    <span className={styles['kpi-highlight']}>
                                        {users.length} mới nhất
                                    </span>
                                </>
                            ) : (
                                <span>Chỉ hiển thị cho quản trị viên</span>
                            )}
                        </div>
                    </Card>
                </Col>
            </Row>

            {/* Analytics Row */}
            <Row gutter={[16, 16]}>
                <Col xs={24} lg={14}>
                    <Card
                        className={styles['panel-card']}
                        title={
                            <div className={styles['card-title-group']}>
                                <span>Hoạt động tuyển dụng theo ngày</span>
                                <span className={styles['card-subtitle']}>
                                    Thống kê hồ sơ nộp mới & tin tuyển dụng được đăng
                                </span>
                            </div>
                        }
                        extra={
                            <Segmented
                                size="small"
                                value={trendRange}
                                onChange={(val) => setTrendRange(val as 7 | 14)}
                                options={[
                                    { label: '7 ngày', value: 7 },
                                    { label: '14 ngày', value: 14 },
                                ]}
                            />
                        }
                    >
                        {loading ? (
                            <Skeleton active paragraph={{ rows: 6 }} />
                        ) : (
                            <>
                                <ActivityTrendChart
                                    data={trendData}
                                    showResumes={canViewResumes}
                                />

                                {canViewResumes && (
                                    <>
                                        <div className={styles['pipeline-bar']}>
                                            {(['PENDING', 'REVIEWING', 'APPROVED', 'REJECTED'] as const).map(
                                                (statusKey) => {
                                                    const count = resumePipeline.counts[statusKey] || 0;
                                                    const pct =
                                                        resumePipeline.sampleTotal > 0
                                                            ? (count / resumePipeline.sampleTotal) * 100
                                                            : 0;
                                                    if (pct <= 0) return null;
                                                    return (
                                                        <Tooltip
                                                            key={statusKey}
                                                            title={`${RESUME_STATUS_META[statusKey].label}: ${count}`}
                                                        >
                                                            <div
                                                                className={styles['pipeline-bar-segment']}
                                                                style={{
                                                                    width: `${pct}%`,
                                                                    background:
                                                                        RESUME_STATUS_META[statusKey].color,
                                                                }}
                                                            />
                                                        </Tooltip>
                                                    );
                                                }
                                            )}
                                        </div>

                                        <div className={styles['pipeline-grid']}>
                                            {(['PENDING', 'REVIEWING', 'APPROVED', 'REJECTED'] as const).map(
                                                (statusKey) => {
                                                    const meta = RESUME_STATUS_META[statusKey];
                                                    const count = resumePipeline.counts[statusKey] || 0;
                                                    const pct =
                                                        resumePipeline.sampleTotal > 0
                                                            ? Math.round(
                                                                (count / resumePipeline.sampleTotal) * 100
                                                            )
                                                            : 0;
                                                    return (
                                                        <div
                                                            key={statusKey}
                                                            className={styles['pipeline-item']}
                                                        >
                                                            <div className={styles['pipeline-label-row']}>
                                                                <span
                                                                    className={styles['pipeline-dot']}
                                                                    style={{ background: meta.color }}
                                                                />
                                                                <span>{meta.label}</span>
                                                            </div>
                                                            <div className={styles['pipeline-value-row']}>
                                                                <span className={styles['pipeline-count']}>
                                                                    {count}
                                                                </span>
                                                                <span className={styles['pipeline-pct']}>
                                                                    {pct}%
                                                                </span>
                                                            </div>
                                                        </div>
                                                    );
                                                }
                                            )}
                                        </div>
                                    </>
                                )}
                            </>
                        )}
                    </Card>
                </Col>

                <Col xs={24} lg={10}>
                    <Card
                        className={styles['panel-card']}
                        title={
                            <div className={styles['card-title-group']}>
                                <span>Cơ cấu tin tuyển dụng</span>
                                <span className={styles['card-subtitle']}>
                                    Phân tích trên {jobs.length} tin gần nhất
                                </span>
                            </div>
                        }
                        extra={
                            <Segmented
                                size="small"
                                value={distributionMode}
                                onChange={(val) =>
                                    setDistributionMode(val as 'level' | 'location')
                                }
                                options={[
                                    { label: 'Cấp bậc', value: 'level' },
                                    { label: 'Khu vực', value: 'location' },
                                ]}
                            />
                        }
                    >
                        {loading ? (
                            <Skeleton active paragraph={{ rows: 7 }} />
                        ) : jobs.length === 0 ? (
                            <Empty description="Chưa có dữ liệu tin tuyển dụng" />
                        ) : (
                            <>
                                <DistributionDonut
                                    segments={donutSegments}
                                    centerLabel={
                                        distributionMode === 'level' ? 'Tổng tin' : 'Khu vực'
                                    }
                                />

                                <div
                                    style={{
                                        marginTop: 20,
                                        paddingTop: 14,
                                        borderTop: '1px solid #f1f5f9',
                                    }}
                                >
                                    <div
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            marginBottom: 8,
                                        }}
                                    >
                                        <span
                                            style={{
                                                fontSize: 13,
                                                fontWeight: 600,
                                                color: '#0f172a',
                                            }}
                                        >
                                            <FireOutlined
                                                style={{ color: '#f97316', marginRight: 6 }}
                                            />
                                            Kỹ năng đang tuyển nhiều
                                        </span>
                                        <Text type="secondary" style={{ fontSize: 12 }}>
                                            Top 5
                                        </Text>
                                    </div>

                                    {jobMetrics.topSkills.length === 0 ? (
                                        <Text type="secondary" style={{ fontSize: 12.5 }}>
                                            Chưa có dữ liệu kỹ năng
                                        </Text>
                                    ) : (
                                        <div className={styles['skill-list']}>
                                            {jobMetrics.topSkills.map(([skill, count]) => (
                                                <div key={skill} className={styles['skill-row']}>
                                                    <div className={styles['skill-meta']}>
                                                        <span>{skill}</span>
                                                        <span style={{ color: '#64748b' }}>
                                                            {count} tin
                                                        </span>
                                                    </div>
                                                    <Progress
                                                        percent={Math.round(
                                                            (count / maxSkillCount) * 100
                                                        )}
                                                        showInfo={false}
                                                        size="small"
                                                        strokeColor={{
                                                            '0%': '#3b82f6',
                                                            '100%': '#6366f1',
                                                        }}
                                                        trailColor="#f1f5f9"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </Card>
                </Col>
            </Row>

            {/* Bottom Operational Row */}
            <Row gutter={[16, 16]}>
                <Col xs={24} lg={14}>
                    <Card
                        className={styles['panel-card']}
                        title={
                            <div className={styles['card-title-group']}>
                                <span>
                                    {canViewResumes
                                        ? 'Hồ sơ ứng tuyển mới nhất'
                                        : 'Tin tuyển dụng mới nhất'}
                                </span>
                                <span className={styles['card-subtitle']}>
                                    {canViewResumes
                                        ? 'Theo dõi các ứng viên vừa nộp CV gần đây'
                                        : 'Các tin tuyển dụng mới được tạo trong hệ thống'}
                                </span>
                            </div>
                        }
                        extra={
                            canViewResumes ? (
                                <Button
                                    type="link"
                                    size="small"
                                    onClick={() => navigate('/admin/resume')}
                                >
                                    Xem tất cả <ArrowRightOutlined />
                                </Button>
                            ) : (
                                canViewJobs && (
                                    <Button
                                        type="link"
                                        size="small"
                                        onClick={() => navigate('/admin/job')}
                                    >
                                        Xem tất cả <ArrowRightOutlined />
                                    </Button>
                                )
                            )
                        }
                    >
                        {loading ? (
                            <Skeleton active paragraph={{ rows: 5 }} />
                        ) : canViewResumes ? (
                            resumes.length === 0 ? (
                                <Empty description="Chưa có hồ sơ ứng tuyển nào" />
                            ) : (
                                <div>
                                    {resumes.slice(0, 6).map((item) => {
                                        const jobName =
                                            typeof item.jobId === 'object' && item.jobId
                                                ? item.jobId.name
                                                : 'Vị trí tuyển dụng';
                                        const companyName =
                                            typeof item.companyId === 'object' && item.companyId
                                                ? item.companyId.name
                                                : '';
                                        const companyLogo =
                                            typeof item.companyId === 'object' && item.companyId
                                                ? item.companyId.logo
                                                : '';
                                        const statusInfo =
                                            RESUME_STATUS_META[(item.status || 'PENDING').toUpperCase()] ||
                                            RESUME_STATUS_META.PENDING;

                                        return (
                                            <div key={item._id} className={styles['recent-item']}>
                                                <div className={styles['recent-left']}>
                                                    <Avatar
                                                        size={40}
                                                        src={
                                                            companyLogo
                                                                ? `${import.meta.env.VITE_BACKEND_URL}/images/company/${companyLogo}`
                                                                : undefined
                                                        }
                                                        style={{
                                                            backgroundColor: '#eff6ff',
                                                            color: '#2563eb',
                                                            fontWeight: 600,
                                                            flexShrink: 0,
                                                        }}
                                                    >
                                                        {item.email?.charAt(0)?.toUpperCase() || 'U'}
                                                    </Avatar>
                                                    <div className={styles['recent-info']}>
                                                        <span className={styles['recent-primary']}>
                                                            {item.email}
                                                        </span>
                                                        <span className={styles['recent-secondary']}>
                                                            {jobName}
                                                            {companyName ? ` • ${companyName}` : ''}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className={styles['recent-right']}>
                                                    <Tag color={statusInfo.tagColor} style={{ marginRight: 0 }}>
                                                        {statusInfo.label}
                                                    </Tag>
                                                    <span className={styles['recent-time']}>
                                                        <ClockCircleOutlined style={{ marginRight: 4 }} />
                                                        {item.createdAt
                                                            ? dayjs(item.createdAt).format('DD/MM HH:mm')
                                                            : '--'}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )
                        ) : jobs.length === 0 ? (
                            <Empty description="Chưa có tin tuyển dụng nào" />
                        ) : (
                            <div>
                                {jobs.slice(0, 6).map((job) => (
                                    <div key={job._id} className={styles['recent-item']}>
                                        <div className={styles['recent-left']}>
                                            <Avatar
                                                size={40}
                                                src={
                                                    job.company?.logo
                                                        ? `${import.meta.env.VITE_BACKEND_URL}/images/company/${job.company.logo}`
                                                        : undefined
                                                }
                                                icon={<ScheduleOutlined />}
                                                style={{
                                                    backgroundColor: '#eff6ff',
                                                    color: '#2563eb',
                                                    flexShrink: 0,
                                                }}
                                            />
                                            <div className={styles['recent-info']}>
                                                <span className={styles['recent-primary']}>
                                                    {job.name}
                                                </span>
                                                <span className={styles['recent-secondary']}>
                                                    {job.company?.name || 'Công ty'} •{' '}
                                                    {formatSalary(job.salary)}
                                                </span>
                                            </div>
                                        </div>
                                        <div className={styles['recent-right']}>
                                            <Tag
                                                color={job.isActive ? 'success' : 'default'}
                                                style={{ marginRight: 0 }}
                                            >
                                                {job.isActive ? 'Đang tuyển' : 'Tạm đóng'}
                                            </Tag>
                                            <span className={styles['recent-time']}>
                                                {job.level}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>
                </Col>

                <Col xs={24} lg={10}>
                    <Space direction="vertical" size={16} style={{ width: '100%' }}>
                        <Card
                            className={styles['panel-card']}
                            title={
                                <div className={styles['card-title-group']}>
                                    <span>Doanh nghiệp nổi bật</span>
                                    <span className={styles['card-subtitle']}>
                                        Công ty mới cập nhật gần đây
                                    </span>
                                </div>
                            }
                            extra={
                                canViewCompanies && (
                                    <Button
                                        type="link"
                                        size="small"
                                        onClick={() => navigate('/admin/company')}
                                    >
                                        Quản lý <ArrowRightOutlined />
                                    </Button>
                                )
                            }
                        >
                            {loading ? (
                                <Skeleton active paragraph={{ rows: 4 }} />
                            ) : companies.length === 0 ? (
                                <Empty description="Chưa có dữ liệu công ty" />
                            ) : (
                                <div>
                                    {companies.slice(0, 4).map((company) => (
                                        <div key={company._id} className={styles['recent-item']}>
                                            <div className={styles['recent-left']}>
                                                <Avatar
                                                    shape="square"
                                                    size={38}
                                                    src={
                                                        company.logo
                                                            ? `${import.meta.env.VITE_BACKEND_URL}/images/company/${company.logo}`
                                                            : undefined
                                                    }
                                                    icon={<BankOutlined />}
                                                    style={{
                                                        backgroundColor: '#f8fafc',
                                                        border: '1px solid #e2e8f0',
                                                        flexShrink: 0,
                                                    }}
                                                />
                                                <div className={styles['recent-info']}>
                                                    <span className={styles['recent-primary']}>
                                                        {company.name}
                                                    </span>
                                                    <span className={styles['recent-secondary']}>
                                                        {company.address || 'Chưa cập nhật địa chỉ'}
                                                    </span>
                                                </div>
                                            </div>
                                            <Tag
                                                icon={<CheckCircleOutlined />}
                                                color="blue"
                                                style={{ marginRight: 0 }}
                                            >
                                                Đối tác
                                            </Tag>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Card>

                        <Card
                            className={styles['panel-card']}
                            title="Điều hướng nhanh"
                        >
                            <div className={styles['quick-nav-grid']}>
                                {canViewJobs && (
                                    <button
                                        type="button"
                                        className={styles['quick-nav-btn']}
                                        onClick={() => navigate('/admin/job')}
                                    >
                                        <ScheduleOutlined style={{ color: '#2563eb' }} />
                                        <span>Quản lý việc làm</span>
                                    </button>
                                )}
                                {canViewResumes && (
                                    <button
                                        type="button"
                                        className={styles['quick-nav-btn']}
                                        onClick={() => navigate('/admin/resume')}
                                    >
                                        <FileTextOutlined style={{ color: '#059669' }} />
                                        <span>Quản lý hồ sơ</span>
                                    </button>
                                )}
                                {canViewCompanies && (
                                    <button
                                        type="button"
                                        className={styles['quick-nav-btn']}
                                        onClick={() => navigate('/admin/company')}
                                    >
                                        <BankOutlined style={{ color: '#7c3aed' }} />
                                        <span>Quản lý công ty</span>
                                    </button>
                                )}
                                {canViewUsers && (
                                    <button
                                        type="button"
                                        className={styles['quick-nav-btn']}
                                        onClick={() => navigate('/admin/user')}
                                    >
                                        <UserOutlined style={{ color: '#ea580c' }} />
                                        <span>Quản lý người dùng</span>
                                    </button>
                                )}
                                {canViewRoles && (
                                    <button
                                        type="button"
                                        className={styles['quick-nav-btn']}
                                        onClick={() => navigate('/admin/role')}
                                    >
                                        <SafetyCertificateOutlined style={{ color: '#0891b2' }} />
                                        <span>Phân quyền (Roles)</span>
                                    </button>
                                )}
                                <button
                                    type="button"
                                    className={styles['quick-nav-btn']}
                                    onClick={() => navigate('/')}
                                >
                                    <ArrowRightOutlined style={{ color: '#475569' }} />
                                    <span>Xem trang tuyển dụng</span>
                                </button>
                            </div>
                        </Card>
                    </Space>
                </Col>
            </Row>
        </div>
    );
};

export default DashboardPage;
