'use client';
import Link from 'next/link';


export default function Home() {
  // في الحالة الفعلية، ستقوم باستيراد البيانات من مصدر خارجي
  const blogPosts = [
    {
      id: 1,
      title: "مثال لمقال من ملف وورد",
      excerpt: "هذا مثال لمقال تم استيراده من ملف Word",
      image: "/images/sample.jpg",
      date: new Date().toLocaleDateString("ar-EG"),
      author: "مثال",
      content: "<p>محتوى المقال سيظهر هنا بعد التحويل من ملف Word</p>"
    }
  ];

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">المقالات</h1>
          <Link 
            href="/upload" 
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition duration-300"
          >
            رفع ملف جديد
          </Link>
        </div>

        {blogPosts.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <p className="text-xl text-gray-600">لا توجد مقالات حتى الآن</p>
            <p className="mt-2 text-gray-500">قم برفع ملف Word لإضافة مقالات جديدة</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogPosts.map(post => (
              <div key={post.id} className="border rounded-xl shadow p-4 bg-white">
                <div className="aspect-video bg-gray-200 rounded-lg mb-3 overflow-hidden">
                  <img 
                    src={post.image} 
                    alt={post.title} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/file.svg';
                      (e.target as HTMLImageElement).className = 'w-1/2 h-1/2 object-contain mx-auto mt-8';
                    }}
                  />
                </div>
                <h2 className="text-lg font-bold mb-1">{post.title}</h2>
                <p className="text-sm text-gray-500 mb-2">
                  {post.author} • {post.date}
                </p>
                <p className="text-gray-600 mb-3">{post.excerpt}</p>
                <div 
                  className="text-sm text-gray-700 line-clamp-3 mb-3" 
                  dangerouslySetInnerHTML={{ __html: post.content.substring(0, 200) + '...' }} 
                />
                <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                  قراءة المزيد
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}