'use client';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Icon } from '@iconify/react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Card } from '@/components/ui/card';
import { CircularProgress } from '@/components/ui/progress';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useEffect } from 'react';
import { useBranchesHook } from '../hooks/useBranchesHook';

export default function BranchesTable() {
    const { data, deleteData, loading, getData } = useBranchesHook();
    const t = useTranslations();
    const router = useRouter();
    const locale = t('locale');

    const columns = [
        { key: 'title', label: t('Branches.ShowBranches.table.title') },
        { key: 'description', label: t('Branches.ShowBranches.table.description') },
        { key: 'Latitude', label: t('Branches.ShowBranches.table.lat') },
        { key: 'Longitude', label: t('Branches.ShowBranches.table.lng') },
        { key: 'Action', label: t('Branches.ShowBranches.table.action') },
    ];

    useEffect(() => {
        getData(locale);
    }, [locale]);

    return (
        <Card>
            <Table>
                <TableHeader>
                    <TableRow>
                        {columns.map((column) => (
                            <TableHead key={column.key}>{column.label}</TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {loading ? (
                        <TableRow>
                            <TableCell colSpan={columns.length} className='text-center'>
                                <div className='flex justify-center items-center h-[277px]'>
                                    <CircularProgress
                                        value='50'
                                        color='primary'
                                        loading
                                        size='xs'
                                        className='w-8 h-8'
                                    />
                                </div>
                            </TableCell>
                        </TableRow>
                    ) : (
                        data?.map((item) => (
                            <TableRow key={item.id}>
                                {/* title */}
                                <TableCell className='font-medium text-card-foreground/80'>
                                    {locale === 'ar' ? item.title_ar : item.title_en}
                                </TableCell>

                                {/* description */}
                                <TableCell className='font-medium text-card-foreground/80'>
                                    {locale === 'ar' ? item.description_ar : item.description_en}
                                </TableCell>

                                {/* Latitude */}
                                <TableCell className='font-medium text-card-foreground/80'>
                                    {item.lat}
                                </TableCell>

                                {/* Longitude */}
                                <TableCell className='font-medium text-card-foreground/80'>
                                    {item.lng}
                                </TableCell>

                                {/* Actions */}
                                <TableCell className='ltr:pr-5 rtl:pl-5'>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button
                                                size='icon'
                                                color='secondary'
                                                className='h-7 rounded-full bg-transparent w-7 data-[state=open]:bg-primary data-[state=open]:text-primary-foreground'
                                            >
                                                <Icon
                                                    icon='heroicons:ellipsis-horizontal'
                                                    className='h-6 w-6'
                                                />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align='end' avoidCollisions>
                                            <DropdownMenuLabel>
                                                {t('Branches.ShowBranches.table.ActionCenter.title')}
                                            </DropdownMenuLabel>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem
                                                onClick={() => {
                                                    router.push(`/${locale}/edit-branche/${item.id}`)
                                                }}
                                            >
                                                <Icon
                                                    icon='heroicons:pencil'
                                                    className='h-4 w-4 mx-2'
                                                />
                                                {t('Branches.ShowBranches.table.ActionCenter.edit')}
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => deleteData(item.id)}>
                                                <Icon icon='heroicons:trash' className='h-4 w-4 mx-2' />
                                                {t('Branches.ShowBranches.table.ActionCenter.delete')}
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
            <ToastContainer />
        </Card>
    );
}
