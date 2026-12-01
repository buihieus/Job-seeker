import { callFetchJob } from '@/config/api';
import { convertSlug, getLocationName } from '@/config/utils';
import { IJob } from '@/types/backend';
import { EnvironmentOutlined, RightOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { Card, Col, Empty, Pagination, Row, Spin, Tag } from 'antd';
import { useState, useEffect } from 'react';
import { isMobile } from 'react-device-detect';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import styles from 'styles/client.module.scss';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
dayjs.extend(relativeTime)

interface IProps {
    showPagination?: boolean;
}

const JobCard = (props: IProps) => {
    const { showPagination = false } = props;

    const [displayJob, setDisplayJob] = useState<IJob[] | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const [current, setCurrent] = useState(1);
    const [pageSize, setPageSize] = useState(showPagination ? 8 : 6);
    const [total, setTotal] = useState(0);
    const [filter, setFilter] = useState("");
    const [sortQuery, setSortQuery] = useState("sort=-updatedAt");
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    useEffect(() => {
        fetchJob();
    }, [current, pageSize, filter, sortQuery, searchParams]);

    const fetchJob = async () => {
        setIsLoading(true)
        let query = `current=${current}&pageSize=${pageSize}`;
        if (filter) {
            query += `&${filter}`;
        }
        const skillsParam = searchParams.get('skills');
        const locationParam = searchParams.get('location');
        if (showPagination && skillsParam) {
            query += `&skills=${skillsParam}`;
        }
        if (showPagination && locationParam) {
            query += `&location=${locationParam}`;
        }
        if (sortQuery) {
            query += `&${sortQuery}`;
        }

        const res = await callFetchJob(query);
        if (res && res.data) {
            setDisplayJob(res.data.result);
            setTotal(res.data.meta.total)
        }
        setIsLoading(false)
    }

    const handleOnchangePage = (pagination: { current: number, pageSize: number }) => {
        if (pagination && pagination.current !== current) {
            setCurrent(pagination.current)
        }
        if (pagination && pagination.pageSize !== pageSize) {
            setPageSize(pagination.pageSize)
            setCurrent(1);
        }
    }

    const handleViewDetailJob = (item: IJob) => {
        const slug = convertSlug(item.name);
        navigate(`/job/${slug}?id=${item._id}`)
    }

    return (
        <div className={`${styles["card-job-section"]}`}>
            <div className={`${styles["job-content"]}`}>
                <Spin spinning={isLoading} tip="Loading...">
                    <Row gutter={[20, 20]}>
                        <Col span={24}>
                            <div className={isMobile ? styles["dflex-mobile"] : styles["dflex-pc"]}>
                                <div>
                                    <div className={styles["title"]}>Công Việc Mới Nhất</div>
                                    <div className={styles["section-subtitle"]}>
                                        Cơ hội việc làm IT hấp dẫn được cập nhật liên tục
                                    </div>
                                </div>
                                {!showPagination &&
                                    <Link to="job" className={styles["view-all-link"]}>
                                        Xem tất cả <RightOutlined />
                                    </Link>
                                }
                            </div>
                        </Col>

                        {displayJob?.map(item => {
                            return (
                                <Col span={24} md={12} key={item._id}>
                                    <Card
                                        size="small"
                                        title={null}
                                        hoverable
                                        className={styles["job-card"]}
                                        onClick={() => handleViewDetailJob(item)}
                                    >
                                        <div className={styles["card-job-content"]}>
                                            <div className={styles["card-job-left"]}>
                                                <img
                                                    alt={item?.company?.name || 'company logo'}
                                                    src={`${import.meta.env.VITE_BACKEND_URL}/images/company/${item?.company?.logo}`}
                                                />
                                            </div>
                                            <div className={styles["card-job-right"]}>
                                                <div className={styles["job-card-header"]}>
                                                    <div className={styles["job-title"]}>{item.name}</div>
                                                    {item.level && (
                                                        <Tag color="blue" className={styles["job-level-tag"]}>
                                                            {item.level}
                                                        </Tag>
                                                    )}
                                                </div>
                                                {item.company?.name && (
                                                    <div className={styles["job-company-name"]}>
                                                        {item.company.name}
                                                    </div>
                                                )}
                                                <div className={styles["job-meta-row"]}>
                                                    <span className={styles["job-location"]}>
                                                        <EnvironmentOutlined style={{ color: '#1677ff' }} />
                                                        &nbsp;{getLocationName(item.location)}
                                                    </span>
                                                    <span className={styles["job-salary"]}>
                                                        <ThunderboltOutlined style={{ color: '#fa8c16' }} />
                                                        &nbsp;{(item.salary + "")?.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} đ
                                                    </span>
                                                </div>
                                                <div className={styles["job-card-footer"]}>
                                                    <div className={styles["job-skills-list"]}>
                                                        {item.skills?.slice(0, 3).map(skill => (
                                                            <Tag key={skill} className={styles["job-skill-tag"]}>
                                                                {skill}
                                                            </Tag>
                                                        ))}
                                                    </div>
                                                    <span className={styles["job-updatedAt"]}>
                                                        {dayjs(item.updatedAt).fromNow()}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                </Col>
                            )
                        })}

                        {(!displayJob || displayJob && displayJob.length === 0)
                            && !isLoading &&
                            <div className={styles["empty"]}>
                                <Empty description="Không có dữ liệu" />
                            </div>
                        }
                    </Row>
                    {showPagination && <>
                        <div style={{ marginTop: 30 }}></div>
                        <Row style={{ display: "flex", justifyContent: "center" }}>
                            <Pagination
                                current={current}
                                total={total}
                                pageSize={pageSize}
                                responsive
                                onChange={(p: number, s: number) => handleOnchangePage({ current: p, pageSize: s })}
                            />
                        </Row>
                    </>}
                </Spin>
            </div>
        </div>
    )
}

export default JobCard;