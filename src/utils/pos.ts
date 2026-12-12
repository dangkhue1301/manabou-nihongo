const POS_TO_JP: Record<string, string> = {
  'Danh từ': '名詞',
  'Danh từ / V-suru': '名詞・する動詞',
  'Danh từ / Phó từ': '名詞・副詞',
  'Danh từ / Tính từ -na': '名詞・な形容詞',
  'Động từ (nhóm 1)': '動詞（Ⅰ）',
  'Động từ (nhóm 2)': '動詞（Ⅱ）',
  'Cụm động từ': '連語・慣用句',
  'Cụm từ': '表現',
  'Tính từ -na': 'な形容詞',
  'Tính từ -i': 'い形容詞',
  'Tính từ -i / Cụm từ': 'い形容詞・表現',
  'Phó từ': '副詞',
  'Liên từ': '接続詞',
  'Hậu tố': '接尾語',
  'Trợ từ/Hậu tố': '助詞・接尾語',
};

export function formatPos(posVi: string, showVietnamese: boolean): string {
  if (showVietnamese) return posVi;
  return POS_TO_JP[posVi] ?? posVi;
}
