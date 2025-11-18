import mammoth from "mammoth";

export async function parseDocx(fileBuffer) {
  const { value } = await mammoth.convertToHtml({ buffer: fileBuffer });

  // ابحث عن محددات المقالات: "المقالة الأولى/الثانية/..." (مع دعم تهجئة "الاولي")
  const html = value || "";
  const markerRegex = /(المقال(?:ة)?\s*(?:الأولى|الاولي|الاولى|اولى|الأول|الاول|اول|الثانية|ثانية|الثاني|ثاني|الثالثة|ثالثة|الثالث|ثالث|الرابعة|رابعة|الرابع|رابع|الخامسة|خامسة|الخامس|خامس|السادسة|سادسة|السادس|سادس|السابعة|سابعة|السابع|سابع|الثامنة|ثامنة|الثامن|ثامن|التاسعة|تاسعة|التاسع|تاسع|العاشرة|العاشره|العاشر|عاشر|الأخيرة|الاخيرة))/gi;

  const markers = [];
  let match;
  while ((match = markerRegex.exec(html)) !== null) {
    markers.push({ index: match.index, text: match[1] });
  }

  // استخرج محتوى كل مقالة بين المحددات
  const segments = [];
  function findBlockStartBefore(html, index) {
    const openBlockRegex = /<(p|h[1-6])[^>]*>/gi;
    let m, lastIdx = index;
    while ((m = openBlockRegex.exec(html)) && m.index < index) {
      lastIdx = m.index;
    }
    return lastIdx;
  }
  for (let i = 0; i < markers.length; i++) {
    const sliceFrom = markers[i].index;
    const afterMarker = html.slice(sliceFrom);
    const closeBlock = afterMarker.match(/<\/(p|h[1-6])>/i);
    const start = closeBlock
      ? sliceFrom + closeBlock.index + closeBlock[0].length
      : sliceFrom + markers[i].text.length;
    const end = i + 1 < markers.length ? findBlockStartBefore(html, markers[i + 1].index) : html.length;
    const segmentHtml = html.slice(start, end).trim();
    segments.push(segmentHtml);
  }

  function excerptFromHtml(h) {
    const text = (h || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    return text.slice(0, 180) || "";
  }

  // استخرج عنوان المقال من أول عنصر عنوان أو فقرة بعد المُحدد
  function cleanLeadingLabels(text) {
    return (text || "")
      .replace(/^(?:عنوان\s+المقال(?:ة|ه)?)[\s:：،\-—–]*\s*/i, "")
      .replace(/^\d+\s*\/\s*/, "")
      .replace(/^[\-•]+\s*/, "")
      .trim();
  }
  function extractTitle(segmentHtml) {
    const blockRegex = /<(h[1-6]|p)[^>]*>([\s\S]*?)<\/\1>/gi;
    let m;
    while ((m = blockRegex.exec(segmentHtml || ""))) {
      const inner = m[2].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
      const cleaned = cleanLeadingLabels(inner);
      if (cleaned) return cleaned;
    }
    return null;
  }

  function getTitleBlockEnd(segmentHtml) {
    const blockRegex = /<(h[1-6]|p)[^>]*>[\s\S]*?<\/\1>/gi;
    let m;
    while ((m = blockRegex.exec(segmentHtml || ""))) {
      const inner = m[0].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
      const cleaned = cleanLeadingLabels(inner);
      if (cleaned) return m.index + m[0].length;
    }
    return -1;
  }

  const articles = segments.map((segment, idx) => {
    const titleCandidate = extractTitle(segment);
    const title = titleCandidate || `المقالة ${idx + 1}`;

    // تجاهل أول كتلة (العنوان) عند بناء المُلخص
    const firstBlockRegex = /<(h[1-6]|p)[^>]*>[\s\S]*?<\/\1>/i;
    const firstBlockMatch = firstBlockRegex.exec(segment || "");
    const bodyForExcerpt = firstBlockMatch
      ? segment.slice(firstBlockMatch.index + firstBlockMatch[0].length)
      : segment;

    const excerpt = bodyForExcerpt
      ? excerptFromHtml(bodyForExcerpt) || "تم استيراده من ملف DOCX"
      : "لم يتم العثور على محتوى لهذه المقالة";

    return {
      id: idx + 1,
      title,
      excerpt,
      image: "/images/sample.jpg",
      content: segment || "<p></p>",
    };
  });

  return articles;
}