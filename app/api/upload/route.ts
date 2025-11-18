import { NextResponse } from "next/server";
import { parseDocx } from "../../../utils/parseDocx";
import { mkdir, writeFile } from "fs/promises";
import { join } from "path";

function normalizeDigits(input = "") {
  const map = { "٠":"0","١":"1","٢":"2","٣":"3","٤":"4","٥":"5","٦":"6","٧":"7","٨":"8","٩":"9" } as Record<string,string>;
  return input.replace(/[٠-٩]/g, (d) => map[d] || d).replace(/\u200F|\u200E|\u061C/g, "");
}
function parseStartDate(raw?: string | null) {
  if (!raw) return null;
  const s = normalizeDigits(String(raw).trim());
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y,m,d] = s.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  }
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(s)) {
    const [d,m,y] = s.split("/").map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  }
  const dt = new Date(s);
  return isNaN(dt.getTime()) ? null : dt;
}
function addDays(date: Date, days: number) {
  const d = new Date(date.getTime());
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}
function formatEnglishTimestamp(date: Date) {
  return date.toISOString().replace(/[:.]/g, "-");
}
function slugify(input = "") {
  const s = normalizeDigits(String(input));
  const stripped = s.replace(/[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED]/g, "");
  const lowered = stripped.toLowerCase();
  return lowered
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-") || "article";
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    
    if (!file) {
      return NextResponse.json({ error: "لم يتم تحميل ملف" }, { status: 400 });
    }

    // معالجة ملف Word
    const buffer = Buffer.from(await file.arrayBuffer());
    const blogPosts = await parseDocx(buffer);

    // قراءة تاريخ البداية وتوليد تواريخ متسلسلة لكل مقالة
    const startDateRaw = (formData.get("startDate") as string) || null;
    const baseDate = parseStartDate(startDateRaw) || new Date();
    const blogPostsOut = blogPosts.map((post, i) => {
      const createdAt = formatEnglishTimestamp(addDays(baseDate, i));
      const slug = slugify(post.title || "");
      return {
        id: post.id,
        title: post.title,
        slug,
        excerpt: post.excerpt,
        image: post.image,
        content: post.content,
        created_at: createdAt,
      };
    });

    // معالجة الصور إذا وجدت
    const images = formData.getAll("images");

    // التأكد من وجود مجلد الصور
    const imagesDir = join(process.cwd(), "public", "images");
    await mkdir(imagesDir, { recursive: true });
function isFileEntry(v: FormDataEntryValue): v is File {
  return typeof v !== "string" && typeof v.arrayBuffer === "function";
}

    for (const entry of images) {
      if (!isFileEntry(entry)) {
        continue;
      }
      const name = entry.name?.trim() || "";
      const size = entry.size ?? 0;
      const type = entry.type ?? "";
      if (!name || size <= 0 || !type.startsWith("image/")) {
        continue;
      }
      const safeName = name.replace(/[^a-zA-Z0-9_.-]/g, "_");
      const imagePath = join(imagesDir, safeName);
      const bytes = await entry.arrayBuffer();
      await writeFile(imagePath, Buffer.from(bytes));
    }

    // حفظ ملف JS في public/articles وإرجاع الرابط العام
    const articlesDir = join(process.cwd(), "public", "articles");
    await mkdir(articlesDir, { recursive: true });
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const fileName = `articles-${timestamp}.js`;
    const filePath = join(articlesDir, fileName);

    const jsContent = `// Generated at ${timestamp}\nwindow.articles = ${JSON.stringify(blogPostsOut, null, 2)};\n`;
    await writeFile(filePath, jsContent, "utf-8");
    const jsUrl = `/articles/${fileName}`;

    return NextResponse.json({ blogPosts: blogPostsOut, jsUrl });
  } catch (error) {
    console.error("خطأ في معالجة الملف:", error);
    return NextResponse.json({ error: "حدث خطأ أثناء معالجة الملف" }, { status: 500 });
  }
}