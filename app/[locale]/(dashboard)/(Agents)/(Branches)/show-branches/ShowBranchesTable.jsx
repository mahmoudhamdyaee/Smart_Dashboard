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
import { useEffect, useState } from 'react';
import { useBranchesHook } from '../hooks/useBranchesHook';
import DeleteConfirmationDialog from '@/components/delete-confirmation-dialog';
import Can, { useCan } from '@/components/auth/Can';
import { permissions } from '@/src/permissions/permissions';

export default function BranchesTable() {
    const { canAny } = useCan();
    const { data, deleteData, loading, getData } = useBranchesHook();
    const t = useTranslations();
    const router = useRouter();
    const locale = t('locale');

    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [deletedData, setDeletedData] = useState(null);

    const handleDeleteConfirmed = async (id) => {
        await deleteData(id);
        setIsDeleteDialogOpen(false);
        setDeletedData(null);
    };

    const columns = [
        { key: 'title', label: t('Branches.ShowBranches.table.title') },
        { key: 'phone', label: t('Branches.ShowBranches.table.phone') },
        { key: 'password', label: t('Branches.ShowBranches.table.password') },
        canAny([permissions.branches.update, permissions.branches.delete]) && {
            key: 'Action',
            label: t('Branches.ShowBranches.table.action'),
        },
    ].filter(Boolean);

    useEffect(() => {
        getData(locale);
    }, [locale]);

    return (
        <>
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

                                {/* phone */}
                                <TableCell className='font-medium text-card-foreground/80'>
                                    {item.phone}
                                </TableCell>

                                {/* password */}
                                <TableCell className='font-medium text-card-foreground/80'>
                                    {item.password}
                                </TableCell>

                                {/* Actions */}
                                <Can any={[permissions.branches.update, permissions.branches.delete]}>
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
                                                <Can permission={permissions.branches.update}>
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
                                                </Can>
                                                <Can permission={permissions.branches.delete}>
                                                    <DropdownMenuItem
                                                        onClick={() => {
                                                            setDeletedData(item);
                                                            setIsDeleteDialogOpen(true);
                                                        }}
                                                    >
                                                        <Icon icon='heroicons:trash' className='h-4 w-4 mx-2' />
                                                        {t('Branches.ShowBranches.table.ActionCenter.delete')}
                                                    </DropdownMenuItem>
                                                </Can>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </Can>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
            <ToastContainer />
        </Card>

        <DeleteConfirmationDialog
            open={isDeleteDialogOpen}
            onClose={() => {
                setIsDeleteDialogOpen(false);
                setDeletedData(null);
            }}
            onConfirm={() => handleDeleteConfirmed(deletedData?.id)}
            title={t("Branches.ShowBranches.DeleteConfirmationDialog.title")}
            description={t("Branches.ShowBranches.DeleteConfirmationDialog.description", { name: locale === 'ar' ? deletedData?.title_ar : deletedData?.title_en })}
            cancelText={t("Branches.ShowBranches.DeleteConfirmationDialog.cancelButtonText")}
            actionText={t("Branches.ShowBranches.DeleteConfirmationDialog.confirmButtonText")}
            loadingText={t("Branches.ShowBranches.DeleteConfirmationDialog.loadingText")}
            defaultToast={false}
            dir={locale === "ar" ? "rtl" : "ltr"}
        />
    </>
    );
}

