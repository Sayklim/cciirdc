import { cn } from '../../lib/utils';

interface SkeletonProps {
    className?: string;
}

export const Skeleton = ({ className }: SkeletonProps) => {
    return (
        <div
            className={cn(
                "animate-pulse bg-gray-100 rounded-lg",
                className
            )}
        />
    );
};

export const HeroSkeleton = () => {
    return (
        <section className="relative min-h-screen pt-32 pb-20 bg-white">
            <div className="compact-container grid grid-cols-1 lg:grid-cols-12 gap-12">
                <div className="lg:col-span-7">
                    <Skeleton className="h-8 w-40 rounded-full mb-8" />
                    <div className="space-y-4 mb-10">
                        <Skeleton className="h-16 lg:h-24 w-full" />
                        <Skeleton className="h-16 lg:h-24 w-3/4" />
                    </div>
                    <div className="space-y-3 mb-12">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                        <Skeleton className="h-4 w-4/6" />
                    </div>
                    <div className="flex gap-4">
                        <Skeleton className="h-16 w-40 rounded-2xl" />
                        <Skeleton className="h-16 w-40 rounded-2xl" />
                    </div>
                </div>
                <div className="lg:col-span-5 hidden lg:block">
                    <div className="bg-gray-50/50 rounded-[3rem] p-12 h-[500px] border border-gray-100">
                        <div className="flex justify-between mb-10">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-6 w-16 rounded-full" />
                        </div>
                        <div className="space-y-8">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="pb-6 border-b border-gray-100">
                                    <Skeleton className="h-3 w-20 mb-3" />
                                    <Skeleton className="h-5 w-full mb-2" />
                                    <Skeleton className="h-5 w-3/4" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export const SectionHeaderSkeleton = () => (
    <div className="mb-16">
        <Skeleton className="h-8 w-32 rounded-full mb-8" />
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <Skeleton className="h-12 lg:h-20 w-1/2" />
            <Skeleton className="h-6 w-1/3" />
        </div>
    </div>
);

export const CardSkeleton = ({ className }: { className?: string }) => {
    return (
        <div className={cn("bg-white rounded-[2.5rem] p-10 border border-gray-100 h-full shadow-sm", className)}>
            <div className="flex justify-between items-start mb-10">
                <Skeleton className="h-16 w-16 rounded-2xl" />
                <Skeleton className="h-6 w-10 rounded-full" />
            </div>
            <Skeleton className="h-3 w-1/4 mb-4" />
            <Skeleton className="h-8 w-3/4 mb-6" />
            <div className="space-y-3">
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
            </div>
            <div className="mt-12 pt-8 border-t border-gray-50">
                <Skeleton className="h-4 w-32" />
            </div>
        </div>
    );
};

export const ImageSkeleton = ({ className }: { className?: string }) => (
    <div className={cn("bg-gray-100 rounded-[4rem] overflow-hidden", className)}>
        <Skeleton className="w-full h-full" />
    </div>
);

export const PartnerAllianceSkeleton = () => (
    <section className="py-24 bg-white">
        <div className="compact-container flex items-center gap-16">
            <div className="min-w-[280px]">
                <Skeleton className="h-6 w-32 rounded-full mb-4" />
                <Skeleton className="h-10 w-full" />
            </div>
            <div className="flex-grow flex gap-12">
                {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="flex flex-col items-center space-y-4">
                        <Skeleton className="h-28 w-28 rounded-2xl" />
                        <Skeleton className="h-3 w-20" />
                    </div>
                ))}
            </div>
        </div>
    </section>
);

export const FeedbackSkeleton = () => (
    <section className="py-32 bg-white">
        <div className="compact-container">
            <div className="bg-gray-50 rounded-[4rem] overflow-hidden flex h-[600px]">
                <div className="w-2/5 p-16 bg-gray-100 space-y-12">
                    <Skeleton className="h-6 w-32 rounded-full" />
                    <Skeleton className="h-20 w-full" />
                    <div className="flex gap-4">
                        {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-10 w-10 rounded-full" />)}
                    </div>
                </div>
                <div className="w-3/5 p-16 bg-white space-y-10">
                    <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <Skeleton className="h-4 w-20" />
                            <Skeleton className="h-14 w-full rounded-2xl" />
                        </div>
                        <div className="space-y-4">
                            <Skeleton className="h-4 w-20" />
                            <Skeleton className="h-14 w-full rounded-2xl" />
                        </div>
                    </div>
                    <div className="space-y-4">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-40 w-full rounded-3xl" />
                    </div>
                    <Skeleton className="h-16 w-full rounded-full" />
                </div>
            </div>
        </div>
    </section>
);

export const PageHeaderSkeleton = () => (
    <section className="relative pt-48 pb-32 bg-white border-b border-gray-100">
        <div className="compact-container">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
                <div className="space-y-12">
                    <Skeleton className="h-8 w-40 rounded-full" />
                    <div className="space-y-4">
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-20 w-3/4" />
                    </div>
                    <div className="border-l-4 border-gray-100 pl-10 space-y-4">
                        <Skeleton className="h-6 w-full" />
                        <Skeleton className="h-6 w-5/6" />
                    </div>
                </div>
                <Skeleton className="h-[500px] w-full rounded-[4rem]" />
            </div>
        </div>
    </section>
);

export const ListSkeleton = () => (
    <div className="space-y-6">
        {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="bg-white border border-gray-100 p-8 rounded-3xl flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <Skeleton className="h-16 w-16 rounded-2xl" />
                    <div className="space-y-3">
                        <Skeleton className="h-6 w-64" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                </div>
                <Skeleton className="h-12 w-12 rounded-xl" />
            </div>
        ))}
    </div>
);

export const ContactSkeleton = () => (
    <section className="py-24 bg-white">
        <div className="compact-container">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-24">
                <div className="space-y-12">
                    <div className="grid grid-cols-2 gap-8">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="p-8 border border-gray-100 rounded-[2rem] space-y-6">
                                <Skeleton className="h-14 w-14 rounded-2xl" />
                                <Skeleton className="h-4 w-20" />
                                <Skeleton className="h-6 w-full" />
                            </div>
                        ))}
                    </div>
                    <Skeleton className="h-80 w-full rounded-[3rem]" />
                </div>
                <div className="p-12 border border-gray-100 rounded-[3rem] space-y-10">
                    <Skeleton className="h-10 w-48 rounded-full" />
                    <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-3"><Skeleton className="h-4 w-20" /><Skeleton className="h-14 w-full rounded-2xl" /></div>
                        <div className="space-y-3"><Skeleton className="h-4 w-20" /><Skeleton className="h-14 w-full rounded-2xl" /></div>
                    </div>
                    <div className="space-y-3"><Skeleton className="h-4 w-20" /><Skeleton className="h-14 w-full rounded-2xl" /></div>
                    <div className="space-y-3"><Skeleton className="h-4 w-20" /><Skeleton className="h-40 w-full rounded-2xl" /></div>
                    <Skeleton className="h-16 w-full rounded-full" />
                </div>
            </div>
        </div>
    </section>
);

export const TeamSkeleton = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-[500px] bg-gray-100 rounded-[2rem] animate-pulse relative">
                <div className="absolute bottom-0 inset-x-0 p-8 space-y-4">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
            </div>
        ))}
    </div>
);

export const GridSkeleton = ({ count = 6 }: { count?: number }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {[...Array(count)].map((_, i) => (
            <div key={i} className="bg-gray-50 rounded-[3rem] h-[500px] animate-pulse space-y-6 overflow-hidden">
                <div className="h-2/3 w-full bg-gray-200" />
                <div className="p-8 space-y-4">
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-20 w-full" />
                </div>
            </div>
        ))}
    </div>
);

export const StatsSkeleton = () => (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
        {[1, 2, 3, 4].map(i => (
            <div key={i} className="p-8 border border-gray-100 rounded-[2rem] space-y-4">
                <div className="h-12 w-12 rounded-2xl bg-gray-100" />
                <Skeleton className="h-10 w-24" />
                <Skeleton className="h-4 w-full" />
            </div>
        ))}
    </div>
);
