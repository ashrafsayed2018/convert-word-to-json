import './globals.css'

export const metadata = {
  title: 'محول Word إلى JSON',
  description: 'تحويل ملفات Word إلى مقالات JSON',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang='ar' dir='rtl'>
      <body className='antialiased'>{children}</body>
    </html>
  )
}
