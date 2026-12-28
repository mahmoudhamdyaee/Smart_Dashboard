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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { CircularProgress } from '@/components/ui/progress';
import { useState, useEffect, useRef } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useBookTeachersHook } from '../hooks/useBookTeachersHook';
import DeleteConfirmationDialog from '@/components/delete-confirmation-dialog';
import Can, { useCan } from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";

export default function BookTeachersTable() {
  const { canAny } = useCan();
  const { data, deleteData, restoreData, getData, loading, deletingId } = useBookTeachersHook();
  const t = useTranslations();
  const locale = useLocale();

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletedData, setDeletedData] = useState(null);
  const [showDeleted, setShowDeleted] = useState(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    getData(locale, showDeleted ? 'only' : null);
  }, [showDeleted, locale]);

  const handleDeleteConfirmed = async (id) => {
    await deleteData(id);
    setIsDeleteDialogOpen(false);
    setDeletedData(null);
  };

  const handleRestore = async (id) => {
    const ok = await restoreData(id);
    if (ok) {
      getData(locale, showDeleted ? 'only' : null);
    }
  };
  const columns = [
    { key: 'Name', label: t('BookTeachers.table.name') },
    { key: 'Courses', label: t('Teachers.table.courses') },
    { key: 'phone', label: t('BookTeachers.table.phone') },
    { key: 'Password', label: t('Teachers.table.password') },
    canAny([
      permissions.teachersBook.update,
      permissions.teachersBook.delete,
    ]) && { key: 'Action', label: t('Teachers.table.action') },
  ].filter(Boolean);

  const router = useRouter();
  return (
    <>
      <Card>
      <div className='p-4 flex justify-end'>
        <label className='flex items-center gap-2 text-sm font-medium cursor-pointer select-none whitespace-nowrap'>
          <Switch
            size='sm'
            checked={showDeleted}
            onCheckedChange={setShowDeleted}
          />
          <span>{t('Teachers.showDeleted')}</span>
        </label>
      </div>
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
                <TableCell className='font-medium'>
                  <div className='flex flex-wrap items-center gap-1.5'>
                    <span>{item.name}</span>
                    {(item.is_deleted || item.deleted_at) && (
                      <Badge
                        color='destructive'
                        variant='soft'
                        className='text-[11px] whitespace-nowrap'
                      >
                        {t('Teachers.deletedBadge')}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  {item.books && item.books.length > 0 ? (
                    item.books.map((book, index) => (
                      <div key={index} className='mb-2'>
                        <ul className='list-disc pl-4'>
                          <li>{book.name}</li>
                          <li>{book.grade_name}</li>
                        </ul>
                        <hr className='w-1/2' />
                      </div>
                    ))
                  ) : (
                    <span>{t('Teachers.table.noCourses')}</span>
                  )}
                </TableCell>
                <TableCell className='font-medium'>{item.phone}</TableCell>
                <TableCell className='font-medium'>{item.password}</TableCell>

                <Can
                  any={[
                    permissions.teachersBook.update,
                    permissions.teachersBook.delete,
                  ]}
                >
                  <TableCell className='ltr:pr-5 rtl:pl-5'>
                    {deletingId === item.id ? (
                      <div>
                        <CircularProgress
                          value='50'
                          color='primary'
                          loading
                          size='xs'
                          className='w-8 h-8'
                        />
                      </div>
                    ) : (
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
                            {t('BookTeachers.table.ActionCenter.title')}
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          {item.is_deleted || item.deleted_at ? (
                            <Can permission={permissions.teachersBook.delete}>
                              <DropdownMenuItem
                                className='cursor-pointer'
                                onClick={() => handleRestore(item.id)}
                              >
                                <Icon
                                  icon='heroicons:arrow-uturn-left'
                                  className='h-4 w-4 mx-2'
                                />
                                {t('Teachers.restore')}
                              </DropdownMenuItem>
                            </Can>
                          ) : (
                            <>
                          <Can permission={permissions.teachersBook.update}>
                            <DropdownMenuItem
                              onClick={() =>
                                router.push(`edit-book-teacher/${item.id}`)
                              }
                            >
                              <Icon
                                icon='heroicons:pencil'
                                className='h-4 w-4 mx-2'
                              />
                              {t('BookTeachers.table.ActionCenter.edit')}
                            </DropdownMenuItem>
                          </Can>
                          <Can permission={permissions.teachersBook.delete}>
                            <DropdownMenuItem
                              onClick={() => {
                                setDeletedData(item);
                                setIsDeleteDialogOpen(true);
                              }}
                            >
                              <Icon
                                icon='heroicons:trash'
                                className='h-4 w-4 mx-2'
                              />
                              {t('BookTeachers.table.ActionCenter.delete')}
                            </DropdownMenuItem>
                          </Can>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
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
      title={t("BookTeachers.DeleteConfirmationDialog.title")}
      description={t("BookTeachers.DeleteConfirmationDialog.description", { name: deletedData?.name })}
      cancelText={t("BookTeachers.DeleteConfirmationDialog.cancelButtonText")}
      actionText={t("BookTeachers.DeleteConfirmationDialog.confirmButtonText")}
      loadingText={t("BookTeachers.DeleteConfirmationDialog.loadingText")}
      defaultToast={false}
      dir={locale === "ar" ? "rtl" : "ltr"}
    />
  </>
  );
}
