'use client';

import { useState, useEffect, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CircularProgress } from '@/components/ui/progress';
import Select from 'react-select';
import { useForm, Controller } from 'react-hook-form';
import Can from '@/components/auth/Can';
import { permissions } from '@/src/permissions/permissions';

export default function CompleteOrdersTable() {
  const t = useTranslations();
  const locale = t('locale');

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [gradesOptions, setGradesOptions] = useState([]);
  const [booksOptions, setBooksOptions] = useState([]);
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const [totalBooksPrice, setTotalBooksPrice] = useState(null);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const {
    formState: { errors },
    control,
    reset,
  } = useForm();

  useEffect(() => {
    fetchGrades();
  }, []);

  useEffect(() => {
    if (selectedGrade) {
      fetchBooksByGrade(selectedGrade.value);
      fetchOrdersData(selectedGrade.value);
    }
  }, [selectedGrade]);

  useEffect(() => {
    if (selectedGrade) {
      fetchOrdersData(selectedGrade.value);
    }
  }, [selectedBook, fromDate, toDate]);

  const fetchGrades = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/admin/grades`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Accept-Language': locale,
            Accept: 'application/json',
          },
        }
      );
      const json = await res.json();
      setGradesOptions(
        json.data.map((grade) => ({ label: grade.name, value: grade.id }))
      );
    } catch (error) {
      console.error('Error loading grades:', error);
    }
  };

  const fetchBooksByGrade = async (gradeId) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/printer/books-by-grade/${gradeId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Accept-Language': locale,
            Accept: 'application/json',
          },
        }
      );
      const json = await res.json();
      setBooksOptions(
        json.data.map((book) => ({ label: book.name, value: book.id }))
      );
    } catch (error) {
      console.error('Error loading books:', error);
    }
  };

  const fetchOrdersData = async (gradeId) => {
    const token = localStorage.getItem('token');
    setLoading(true);
    try {
      let url = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/printer/total-copies/${gradeId}`;
      const params = [];
      if (selectedBook?.value) params.push(`book_id=${selectedBook.value}`);
      if (fromDate) params.push(`from=${fromDate}`);
      if (toDate) params.push(`to=${toDate}`);
      if (params.length) url += `?${params.join('&')}`;

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Accept-Language': locale,
          Accept: 'application/json',
        },
      });
      const json = await res.json();
      setData(json.data || []);

      setTotalBooksPrice(json?.total_price || null);
    } catch (error) {
      console.error('Error fetching order data:', error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };
  const handleDownloadPdf = async (gradeId) => {
    const token = localStorage.getItem('token');
    console.log(token);
    setLoading(true);
    try {
      let url = `${process.env.NEXT_PUBLIC_BACKEND_BASE_URL}/api/printer/download-pdf`;
      const params = [];
      if (selectedBook?.value) params.push(`book_id=${selectedBook.value}`);
      if (fromDate) params.push(`from=${fromDate}`);
      if (toDate) params.push(`to=${toDate}`);
      if (params.length) url += `?${params.join('&')}`;

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Accept-Language': locale,
          Accept: 'application/json',
        },
      });

      const blob = await res.blob();
      const urlPDF = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = urlPDF;
      link.download = 'كل المذكرات.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(urlPDF);
    } catch (error) {
      console.error('Error fetching order data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    reset();
    setSelectedGrade(null);
    setSelectedBook(null);
    setFromDate('');
    setToDate('');
    setBooksOptions([]);
    setData([]);
    setTotalBooksPrice(null);
  };
  const columns = [
    { key: 'title', label: t('Orders.table.Notes') },
    { key: 'total_copies', label: t('Orders.table.total_copies') },
    { key: 'teacher_profit', label: t('Orders.table.teacher_profit') },
    { key: 'book_price', label: t('Orders.table.book_price') },
    { key: 'total_money', label: t('Orders.table.total_money') },
  ];

  return (
    <Card>
      <div className='flex flex-wrap gap-4 p-4 items-center'>
        <div className='w-1/6'>
          <Controller
            name='grade_id'
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                options={gradesOptions}
                placeholder={t('Orders.selectGrade')}
                onChange={(val) => {
                  field.onChange(val);
                  setSelectedGrade(val);
                }}
                value={selectedGrade}
              />
            )}
          />
        </div>
        <div className='w-1/6'>
          <Controller
            name='book_id'
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                options={booksOptions}
                placeholder={t('Orders.selectBook')}
                onChange={(val) => {
                  field.onChange(val);
                  setSelectedBook(val);
                }}
                value={selectedBook}
              />
            )}
          />
        </div>

        <div className='flex gap-3 items-center'>
          <label htmlFor='fromDate'> {t('Orders.from')}</label>
          <input
            type='date'
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className='p-2 border rounded'
          />
          <label htmlFor='toDate'> {t('Orders.to')}</label>
          <input
            type='date'
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className='p-2 border rounded'
          />
        </div>
        <Button onClick={handleReset} variant='outline'>
          {t('Orders.resetFilters')}
        </Button>
        <Can permission={permissions.orderBooks.downloadReport}>
          <button
            className='bg-red-500 text-white py-2 px-4 rounded'
            onClick={() => handleDownloadPdf()}
          >
            {t('Orders.downloadPdf')}
          </button>
        </Can>
        <div className='font-semibold'>
          {t('Orders.booksTotalPrice')} : {totalBooksPrice ?? '-'}
          {/* {t('Orders.booksTotalPrice')} : {totalAmount.toLocaleString()} */}
        </div>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((col) => (
              <TableHead key={col.key}>{col.label}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={columns.length} className='text-center'>
                <CircularProgress loading size='xs' className='w-8 h-8' />
              </TableCell>
            </TableRow>
          ) : data?.length > 0 ? (
            data.map((row, idx) => (
              <TableRow key={idx}>
                <TableCell>{row.title || '-'}</TableCell>
                <TableCell>{row.total_copies || '-'}</TableCell>
                <TableCell>{row.teacher_profit || '-'}</TableCell>
                <TableCell>{row.print_price || '-'}</TableCell>
                <TableCell>{row.total_money || '-'}</TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className='text-center text-gray-500'
              >
                {t('Orders.no-data-available')}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  );
}
