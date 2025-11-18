'use client'

import { useState } from 'react'

export default function UploadPage() {
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [jsUrl, setJsUrl] = useState<string | null>(null)

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setJsUrl(null)

    try {
      const formData = new FormData(e.currentTarget)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        throw new Error(`خطأ في الاستجابة: ${res.status}`)
      }

      const data = await res.json()
      setResult(data.blogPosts)
      setJsUrl(data.jsUrl || null)
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء رفع الملف')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='p-6 max-w-4xl mx-auto'>
      <h1 className='text-2xl font-bold mb-6 text-center'>
        تحويل ملف Word إلى مقالات
      </h1>

      <div className='bg-white shadow-md rounded-lg p-6 mb-8'>
        <h2 className='text-xl mb-4 font-semibold'>رفع ملف المقالات (Word)</h2>
        <form onSubmit={handleUpload} className='space-y-4'>
          <div className='border-2 border-dashed border-gray-300 rounded-lg p-6 text-center'>
            <label className='block mb-2 text-sm font-medium'>
              تاريخ بداية المقالات
              <input
                type='date'
                name='startDate'
                required
                className='block w-full mt-2 text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold'
              />
            </label>
          </div>

          <div className='border-2 border-dashed border-gray-300 rounded-lg p-6 text-center'>
            <label className='block mb-2 text-sm font-medium'>
              اختر ملف Word (.docx)
              <input
                type='file'
                name='file'
                accept='.docx'
                required
                className='block w-full mt-2 text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100'
              />
            </label>
          </div>

          <div className='border-2 border-dashed border-gray-300 rounded-lg p-6 text-center'>
            <label className='block mb-2 text-sm font-medium'>
              رفع الصور (اختياري)
              <input
                type='file'
                name='images'
                multiple
                accept='image/*'
                className='block w-full mt-2 text-sm text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-md file:border-0
                  file:text-sm file:font-semibold
                  file:bg-green-50 file:text-green-700
                  hover:file:bg-green-100'
              />
            </label>
          </div>

          <button
            type='submit'
            disabled={loading}
            className='w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition duration-300 disabled:opacity-50'
          >
            {loading ? 'جاري المعالجة...' : 'رفع وتحويل الملف'}
          </button>
        </form>

        {error && (
          <div className='mt-4 p-3 bg-red-100 text-red-700 rounded-md'>
            {error}
          </div>
        )}
      </div>

      {result && (
        <div className='bg-white shadow-md rounded-lg p-6'>
          <h2 className='text-xl mb-4 font-semibold'>نتيجة التحويل</h2>
          <pre className='bg-gray-100 p-4 rounded-md overflow-auto text-sm'>
            {JSON.stringify(result, null, 2)}
          </pre>

          {jsUrl && (
            <div className='mt-4'>
              <a
                href={jsUrl}
                download
                className='inline-block bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md'
              >
                تنزيل ملف JS
              </a>
              <p className='mt-2 text-sm text-gray-600'>
                رابط عام: <a href={jsUrl} className='text-blue-600 underline'>{jsUrl}</a>
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
