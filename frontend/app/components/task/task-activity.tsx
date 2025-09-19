import { fetchData } from "@/lib/fetch-utils"
import { useQuery } from "@tanstack/react-query"
import CustomLoader from "../Loader"
import type { ActivityLog } from "@/types"
import { getActivityIcon } from "./task-icons"
import { formatDistanceToNow } from "date-fns"
import { ArrowUp } from "lucide-react"
import { useEffect, useRef, useState } from "react"

const TaskActivity = ({ resourceId }: { resourceId: string }) => {
    const { data, isPending } = useQuery({
        queryKey: ["task-activity", resourceId],
        queryFn: () => fetchData(`/tasks/${resourceId}/activity`),
    }) as {
        data: ActivityLog[];
        isPending: boolean;
    };

    const scrollRef = useRef<HTMLDivElement | null>(null);
    const [showScrollTop, setShowScrollTop] = useState(false);

    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;

        const handleScroll = () => {
            setShowScrollTop(el.scrollTop > 150);
        };

        el.addEventListener("scroll", handleScroll);
        return () => el.removeEventListener("scroll", handleScroll);
    }, []);

    if (isPending) {
        return <CustomLoader />;
    }

    const scrollToTop = () => {
        scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <div className="relative">
            <div
                ref={scrollRef}
                className="bg-card rounded-lg p-6 shadow-sm h-[574px] overflow-y-auto custom-scrollbar"
            >
                <h3 className="text-lg font-semibold text-muted-foreground mb-6">
                    Activity
                </h3>

                <div className="space-y-5">
                    {data?.map((activity) => (
                        <div
                            key={activity._id}
                            className="flex items-start gap-3 border-b last:border-0 border-border pb-4"
                        >
                            <div className="flex-shrink-0 size-9 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                {getActivityIcon(activity.action)}
                            </div>

                            <div className="flex flex-col">
                                <p className="text-sm leading-relaxed text-foreground">
                                    <span className="font-medium">{activity.user.name} </span>
                                    {activity.details?.description}
                                </p>
                                <span className="text-xs text-muted-foreground mt-1">
                                    {formatDistanceToNow(new Date(activity.createdAt), {
                                        addSuffix: true,
                                    })}
                                </span>
                            </div>
                        </div>
                    ))}

                    {!data?.length && (
                        <p className="text-sm text-muted-foreground text-center py-10">
                            No activity yet.
                        </p>
                    )}
                </div>
            </div>

            {showScrollTop && (
                <button
                    onClick={scrollToTop}
                    className="absolute bottom-4 right-4 bg-primary text-white p-2 rounded-full shadow-lg hover:bg-primary/90 transition"
                >
                    <ArrowUp className="h-5 w-5" />
                </button>
            )}
        </div>
    );
};

export default TaskActivity;
