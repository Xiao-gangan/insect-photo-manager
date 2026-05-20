import type {
  ClassificationOption,
  ClassificationTreeNode,
  CustomTaxonEntry,
  IdentificationStatus,
  PhotoRecord,
  TaxonNode,
} from "./types";

export const baseTaxonTree: TaxonNode[] = [
  { id: "all", label: "全部记录", match: () => true },
  {
    id: "animalia",
    label: "动物界 Animalia",
    match: (record) => ["arthropods", "reptiles", "birds", "mollusks", "insects", "arachnids", "vertebrates"].includes(record.branch),
    children: [
      {
        id: "arthropoda",
        label: "节肢动物门 Arthropoda",
        match: (record) => record.branch === "arthropods",
        children: [
          {
            id: "insecta",
            label: "昆虫纲 Insecta",
            match: (record) => record.branch === "arthropods",
            children: [
              {
                id: "coleoptera",
                label: "鞘翅目 Coleoptera",
                match: (record) => record.coarseCategory === "甲虫",
                children: [{ id: "beetles", label: "甲虫 待细分", match: (record) => record.coarseCategory === "甲虫" }],
              },
              {
                id: "blattodea",
                label: "蜚蠊目 Blattodea",
                match: (record) => record.coarseCategory === "白蚁",
                children: [{ id: "termites", label: "白蚁 待细分", match: (record) => record.coarseCategory === "白蚁" }],
              },
              { id: "mantodea", label: "螳螂目 Mantodea", match: (record) => record.coarseCategory === "螳螂" },
              { id: "lepidoptera", label: "鳞翅目 Lepidoptera", match: (record) => record.coarseCategory === "鳞翅目" },
              { id: "odonata", label: "蜻蜓目 Odonata", match: (record) => record.coarseCategory === "蜻蜓" },
              { id: "hemiptera", label: "半翅目 Hemiptera", match: (record) => record.coarseCategory === "半翅目" },
              { id: "diptera", label: "双翅目 Diptera", match: (record) => record.coarseCategory === "双翅目" },
              { id: "hymenoptera", label: "膜翅目 Hymenoptera", match: (record) => record.coarseCategory === "膜翅目" },
              { id: "orthoptera", label: "直翅目 Orthoptera", match: (record) => record.coarseCategory === "直翅目" },
              { id: "neuroptera", label: "脉翅目 Neuroptera", match: (record) => record.coarseCategory === "脉翅目" },
              { id: "phasmatodea", label: "竹节虫目 Phasmatodea", match: (record) => record.coarseCategory === "竹节虫目" },
              { id: "dermaptera", label: "革翅目 Dermaptera", match: (record) => record.coarseCategory === "革翅目" },
              { id: "unknown-insects", label: "未知昆虫 待鉴定", match: (record) => record.coarseCategory === "未知" },
              { id: "unidentified", label: "未分类昆虫/节肢动物", match: (record) => record.coarseCategory === "未分类" },
            ],
          },
          {
            id: "arachnida",
            label: "蛛形纲 Arachnida",
            match: (record) => ["蜘蛛", "蝎", "蜱螨", "盲蛛"].includes(record.coarseCategory),
            children: [
              { id: "araneae", label: "蜘蛛目 Araneae", match: (record) => record.coarseCategory === "蜘蛛" },
              { id: "scorpiones", label: "蝎目 Scorpiones", match: (record) => record.coarseCategory === "蝎" },
              { id: "acari", label: "蜱螨类 Acari", match: (record) => record.coarseCategory === "蜱螨" },
              { id: "opiliones", label: "盲蛛目 Opiliones", match: (record) => record.coarseCategory === "盲蛛" },
            ],
          },
          {
            id: "myriapoda",
            label: "多足类 Myriapoda",
            match: (record) => ["蜈蚣", "马陆"].includes(record.coarseCategory),
            children: [
              { id: "chilopoda", label: "唇足纲 Chilopoda / 蜈蚣", match: (record) => record.coarseCategory === "蜈蚣" },
              { id: "diplopoda", label: "倍足纲 Diplopoda / 马陆", match: (record) => record.coarseCategory === "马陆" },
            ],
          },
          {
            id: "crustacea",
            label: "甲壳类 Crustacea",
            match: (record) => record.coarseCategory === "甲壳类",
            children: [{ id: "isopoda", label: "等足目 Isopoda / 鼠妇", match: (record) => record.coarseCategory === "甲壳类" }],
          },
        ],
      },
      {
        id: "chordata",
        label: "脊索动物门 Chordata",
        match: (record) => ["reptiles", "birds"].includes(record.branch),
        children: [
          {
            id: "reptilia",
            label: "爬行纲 Reptilia",
            match: (record) => record.branch === "reptiles",
            children: [
              {
                id: "squamata",
                label: "有鳞目 Squamata",
                match: (record) => ["蛇", "蜥蜴", "壁虎"].includes(record.coarseCategory),
                children: [
                  { id: "snakes", label: "蛇亚目 Serpentes", match: (record) => record.coarseCategory === "蛇" },
                  { id: "lizards", label: "蜥蜴类 Lacertilia", match: (record) => record.coarseCategory === "蜥蜴" },
                  { id: "geckos", label: "壁虎类 Gekkota", match: (record) => record.coarseCategory === "壁虎" },
                ],
              },
              { id: "testudines", label: "龟鳖目 Testudines", match: (record) => record.coarseCategory === "龟鳖" },
            ],
          },
          {
            id: "aves",
            label: "鸟纲 Aves",
            match: (record) => record.branch === "birds",
            children: [
              { id: "passeriformes", label: "雀形目 Passeriformes", match: (record) => record.coarseCategory === "雀形目" },
              { id: "columbiformes", label: "鸽形目 Columbiformes", match: (record) => record.coarseCategory === "鸽形目" },
              { id: "piciformes", label: "鴷形目 Piciformes", match: (record) => record.coarseCategory === "鴷形目" },
              { id: "accipitriformes", label: "鹰形目 Accipitriformes", match: (record) => record.coarseCategory === "鹰形目" },
              { id: "strigiformes", label: "鸮形目 Strigiformes", match: (record) => record.coarseCategory === "鸮形目" },
              { id: "anseriformes", label: "雁形目 Anseriformes", match: (record) => record.coarseCategory === "雁形目" },
              { id: "charadriiformes", label: "鸻形目 Charadriiformes", match: (record) => record.coarseCategory === "鸻形目" },
            ],
          },
        ],
      },
      {
        id: "mollusca",
        label: "软体动物门 Mollusca",
        match: (record) => record.branch === "mollusks",
        children: [
          {
            id: "gastropoda",
            label: "腹足纲 Gastropoda",
            match: (record) => ["蜗牛", "蛞蝓"].includes(record.coarseCategory),
            children: [
              { id: "snails", label: "蜗牛 待细分", match: (record) => record.coarseCategory === "蜗牛" },
              { id: "slugs", label: "蛞蝓 待细分", match: (record) => record.coarseCategory === "蛞蝓" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "non-target-records",
    label: "非目标记录",
    match: (record) => record.coarseCategory === "非目标记录" || record.branch === "plants" || record.coarseCategory === "植物",
    children: [
      {
        id: "landscape-records",
        label: "风景",
        match: (record) => record.coarseCategory === "非目标记录" && (record.commonName === "风景记录" || record.taxonPath.includes("风景")),
      },
      {
        id: "people-records",
        label: "人物",
        match: (record) => record.coarseCategory === "非目标记录" && (record.commonName === "人物记录" || record.taxonPath.includes("人物")),
      },
      {
        id: "plant-records",
        label: "植物 Plantae",
        match: (record) => record.branch === "plants" || record.coarseCategory === "植物",
      },
    ],
  },
];

export const baseClassificationOptions: ClassificationOption[] = [
  {
    id: "beetles",
    label: "动物界 > 节肢动物门 > 昆虫纲 > 鞘翅目 > 甲虫 待细分",
    branch: "arthropods",
    coarseCategory: "甲虫",
    taxonPath: ["动物界", "节肢动物门", "昆虫纲", "鞘翅目"],
    identificationStatus: "粗分类",
  },
  {
    id: "termites",
    label: "动物界 > 节肢动物门 > 昆虫纲 > 蜚蠊目 > 白蚁 待细分",
    branch: "arthropods",
    coarseCategory: "白蚁",
    taxonPath: ["动物界", "节肢动物门", "昆虫纲", "蜚蠊目", "等翅下目"],
    identificationStatus: "粗分类",
  },
  {
    id: "mantodea",
    label: "动物界 > 节肢动物门 > 昆虫纲 > 螳螂目",
    branch: "arthropods",
    coarseCategory: "螳螂",
    taxonPath: ["动物界", "节肢动物门", "昆虫纲", "螳螂目"],
    identificationStatus: "粗分类",
  },
  {
    id: "lepidoptera",
    label: "动物界 > 节肢动物门 > 昆虫纲 > 鳞翅目",
    branch: "arthropods",
    coarseCategory: "鳞翅目",
    taxonPath: ["动物界", "节肢动物门", "昆虫纲", "鳞翅目"],
    identificationStatus: "粗分类",
  },
  {
    id: "odonata",
    label: "动物界 > 节肢动物门 > 昆虫纲 > 蜻蜓目",
    branch: "arthropods",
    coarseCategory: "蜻蜓",
    taxonPath: ["动物界", "节肢动物门", "昆虫纲", "蜻蜓目"],
    identificationStatus: "粗分类",
  },
  {
    id: "hemiptera",
    label: "动物界 > 节肢动物门 > 昆虫纲 > 半翅目",
    branch: "arthropods",
    coarseCategory: "半翅目",
    taxonPath: ["动物界", "节肢动物门", "昆虫纲", "半翅目"],
    identificationStatus: "粗分类",
  },
  {
    id: "spiders",
    label: "动物界 > 节肢动物门 > 蛛形纲 > 蜘蛛目",
    branch: "arthropods",
    coarseCategory: "蜘蛛",
    taxonPath: ["动物界", "节肢动物门", "蛛形纲", "蜘蛛目"],
    identificationStatus: "粗分类",
  },
  {
    id: "scorpiones",
    label: "动物界 > 节肢动物门 > 蛛形纲 > 蝎目",
    branch: "arthropods",
    coarseCategory: "蝎",
    taxonPath: ["动物界", "节肢动物门", "蛛形纲", "蝎目"],
    identificationStatus: "粗分类",
  },
  {
    id: "acari",
    label: "动物界 > 节肢动物门 > 蛛形纲 > 蜱螨类",
    branch: "arthropods",
    coarseCategory: "蜱螨",
    taxonPath: ["动物界", "节肢动物门", "蛛形纲", "蜱螨类"],
    identificationStatus: "粗分类",
  },
  {
    id: "opiliones",
    label: "动物界 > 节肢动物门 > 蛛形纲 > 盲蛛目",
    branch: "arthropods",
    coarseCategory: "盲蛛",
    taxonPath: ["动物界", "节肢动物门", "蛛形纲", "盲蛛目"],
    identificationStatus: "粗分类",
  },
  {
    id: "diptera",
    label: "动物界 > 节肢动物门 > 昆虫纲 > 双翅目",
    branch: "arthropods",
    coarseCategory: "双翅目",
    taxonPath: ["动物界", "节肢动物门", "昆虫纲", "双翅目"],
    identificationStatus: "粗分类",
  },
  {
    id: "hymenoptera",
    label: "动物界 > 节肢动物门 > 昆虫纲 > 膜翅目",
    branch: "arthropods",
    coarseCategory: "膜翅目",
    taxonPath: ["动物界", "节肢动物门", "昆虫纲", "膜翅目"],
    identificationStatus: "粗分类",
  },
  {
    id: "orthoptera",
    label: "动物界 > 节肢动物门 > 昆虫纲 > 直翅目",
    branch: "arthropods",
    coarseCategory: "直翅目",
    taxonPath: ["动物界", "节肢动物门", "昆虫纲", "直翅目"],
    identificationStatus: "粗分类",
  },
  {
    id: "neuroptera",
    label: "动物界 > 节肢动物门 > 昆虫纲 > 脉翅目",
    branch: "arthropods",
    coarseCategory: "脉翅目",
    taxonPath: ["动物界", "节肢动物门", "昆虫纲", "脉翅目"],
    identificationStatus: "粗分类",
  },
  {
    id: "phasmatodea",
    label: "动物界 > 节肢动物门 > 昆虫纲 > 竹节虫目",
    branch: "arthropods",
    coarseCategory: "竹节虫目",
    taxonPath: ["动物界", "节肢动物门", "昆虫纲", "竹节虫目"],
    identificationStatus: "粗分类",
  },
  {
    id: "dermaptera",
    label: "动物界 > 节肢动物门 > 昆虫纲 > 革翅目",
    branch: "arthropods",
    coarseCategory: "革翅目",
    taxonPath: ["动物界", "节肢动物门", "昆虫纲", "革翅目"],
    identificationStatus: "粗分类",
  },
  {
    id: "chilopoda",
    label: "动物界 > 节肢动物门 > 多足类 > 唇足纲",
    branch: "arthropods",
    coarseCategory: "蜈蚣",
    taxonPath: ["动物界", "节肢动物门", "多足类", "唇足纲"],
    identificationStatus: "粗分类",
  },
  {
    id: "diplopoda",
    label: "动物界 > 节肢动物门 > 多足类 > 倍足纲",
    branch: "arthropods",
    coarseCategory: "马陆",
    taxonPath: ["动物界", "节肢动物门", "多足类", "倍足纲"],
    identificationStatus: "粗分类",
  },
  {
    id: "isopoda",
    label: "动物界 > 节肢动物门 > 甲壳类 > 等足目",
    branch: "arthropods",
    coarseCategory: "甲壳类",
    taxonPath: ["动物界", "节肢动物门", "甲壳类", "等足目"],
    identificationStatus: "粗分类",
  },
  {
    id: "snakes",
    label: "动物界 > 脊索动物门 > 爬行纲 > 有鳞目 > 蛇亚目",
    branch: "reptiles",
    coarseCategory: "蛇",
    taxonPath: ["动物界", "脊索动物门", "爬行纲", "有鳞目", "蛇亚目"],
    identificationStatus: "粗分类",
  },
  {
    id: "lizards",
    label: "动物界 > 脊索动物门 > 爬行纲 > 有鳞目 > 蜥蜴类",
    branch: "reptiles",
    coarseCategory: "蜥蜴",
    taxonPath: ["动物界", "脊索动物门", "爬行纲", "有鳞目", "蜥蜴类"],
    identificationStatus: "粗分类",
  },
  {
    id: "geckos",
    label: "动物界 > 脊索动物门 > 爬行纲 > 有鳞目 > 壁虎类",
    branch: "reptiles",
    coarseCategory: "壁虎",
    taxonPath: ["动物界", "脊索动物门", "爬行纲", "有鳞目", "壁虎类"],
    identificationStatus: "粗分类",
  },
  {
    id: "testudines",
    label: "动物界 > 脊索动物门 > 爬行纲 > 龟鳖目",
    branch: "reptiles",
    coarseCategory: "龟鳖",
    taxonPath: ["动物界", "脊索动物门", "爬行纲", "龟鳖目"],
    identificationStatus: "粗分类",
  },
  {
    id: "passeriformes",
    label: "动物界 > 脊索动物门 > 鸟纲 > 雀形目",
    branch: "birds",
    coarseCategory: "雀形目",
    taxonPath: ["动物界", "脊索动物门", "鸟纲", "雀形目"],
    identificationStatus: "粗分类",
  },
  {
    id: "columbiformes",
    label: "动物界 > 脊索动物门 > 鸟纲 > 鸽形目",
    branch: "birds",
    coarseCategory: "鸽形目",
    taxonPath: ["动物界", "脊索动物门", "鸟纲", "鸽形目"],
    identificationStatus: "粗分类",
  },
  {
    id: "piciformes",
    label: "动物界 > 脊索动物门 > 鸟纲 > 鴷形目",
    branch: "birds",
    coarseCategory: "鴷形目",
    taxonPath: ["动物界", "脊索动物门", "鸟纲", "鴷形目"],
    identificationStatus: "粗分类",
  },
  {
    id: "accipitriformes",
    label: "动物界 > 脊索动物门 > 鸟纲 > 鹰形目",
    branch: "birds",
    coarseCategory: "鹰形目",
    taxonPath: ["动物界", "脊索动物门", "鸟纲", "鹰形目"],
    identificationStatus: "粗分类",
  },
  {
    id: "strigiformes",
    label: "动物界 > 脊索动物门 > 鸟纲 > 鸮形目",
    branch: "birds",
    coarseCategory: "鸮形目",
    taxonPath: ["动物界", "脊索动物门", "鸟纲", "鸮形目"],
    identificationStatus: "粗分类",
  },
  {
    id: "anseriformes",
    label: "动物界 > 脊索动物门 > 鸟纲 > 雁形目",
    branch: "birds",
    coarseCategory: "雁形目",
    taxonPath: ["动物界", "脊索动物门", "鸟纲", "雁形目"],
    identificationStatus: "粗分类",
  },
  {
    id: "charadriiformes",
    label: "动物界 > 脊索动物门 > 鸟纲 > 鸻形目",
    branch: "birds",
    coarseCategory: "鸻形目",
    taxonPath: ["动物界", "脊索动物门", "鸟纲", "鸻形目"],
    identificationStatus: "粗分类",
  },
  {
    id: "snails",
    label: "动物界 > 软体动物门 > 腹足纲 > 蜗牛 待细分",
    branch: "mollusks",
    coarseCategory: "蜗牛",
    taxonPath: ["动物界", "软体动物门", "腹足纲"],
    identificationStatus: "粗分类",
  },
  {
    id: "slugs",
    label: "动物界 > 软体动物门 > 腹足纲 > 蛞蝓 待细分",
    branch: "mollusks",
    coarseCategory: "蛞蝓",
    taxonPath: ["动物界", "软体动物门", "腹足纲", "蛞蝓"],
    identificationStatus: "粗分类",
  },
  {
    id: "unknown",
    label: "动物界 > 待鉴定",
    branch: "arthropods",
    coarseCategory: "未知",
    taxonPath: ["动物界", "待鉴定"],
    identificationStatus: "待鉴定",
  },
  {
    id: "unclassified",
    label: "动物界 > 待分类",
    branch: "uncategorized",
    coarseCategory: "未分类",
    taxonPath: ["动物界", "待分类"],
    identificationStatus: "待鉴定",
  },
  {
    id: "landscape-records",
    label: "非目标记录 > 风景",
    branch: "uncategorized",
    coarseCategory: "非目标记录",
    taxonPath: ["非目标记录", "风景"],
    identificationStatus: "已鉴定",
  },
  {
    id: "people-records",
    label: "非目标记录 > 人物",
    branch: "uncategorized",
    coarseCategory: "非目标记录",
    taxonPath: ["非目标记录", "人物"],
    identificationStatus: "已鉴定",
  },
  {
    id: "plant-records",
    label: "非目标记录 > 植物 Plantae",
    branch: "plants",
    coarseCategory: "植物",
    taxonPath: ["植物界 Plantae", "被子植物 Angiosperms", "待鉴定"],
    identificationStatus: "粗分类",
  },
];

const baseOptionById = Object.fromEntries(baseClassificationOptions.map((option) => [option.id, option])) as Record<
  string,
  ClassificationOption
>;

export const baseClassificationTree: ClassificationTreeNode[] = [
  {
    id: "animalia-edit",
    label: "动物界 Animalia",
    children: [
      {
        id: "arthropoda-edit",
        label: "节肢动物门 Arthropoda",
        children: [
          {
            id: "insecta-edit",
            label: "昆虫纲 Insecta",
            children: [
              { id: "coleoptera-option", label: "鞘翅目 Coleoptera / 甲虫", option: baseOptionById.beetles },
              { id: "blattodea-option", label: "蜚蠊目 Blattodea / 白蚁", option: baseOptionById.termites },
              { id: "mantodea-option", label: "螳螂目 Mantodea", option: baseOptionById.mantodea },
              { id: "lepidoptera-option", label: "鳞翅目 Lepidoptera", option: baseOptionById.lepidoptera },
              { id: "odonata-option", label: "蜻蜓目 Odonata", option: baseOptionById.odonata },
              { id: "hemiptera-option", label: "半翅目 Hemiptera", option: baseOptionById.hemiptera },
              { id: "diptera-option", label: "双翅目 Diptera", option: baseOptionById.diptera },
              { id: "hymenoptera-option", label: "膜翅目 Hymenoptera", option: baseOptionById.hymenoptera },
              { id: "orthoptera-option", label: "直翅目 Orthoptera", option: baseOptionById.orthoptera },
              { id: "neuroptera-option", label: "脉翅目 Neuroptera", option: baseOptionById.neuroptera },
              { id: "phasmatodea-option", label: "竹节虫目 Phasmatodea", option: baseOptionById.phasmatodea },
              { id: "dermaptera-option", label: "革翅目 Dermaptera", option: baseOptionById.dermaptera },
              { id: "unknown-option", label: "未知昆虫 / 待鉴定", option: baseOptionById.unknown },
              { id: "unclassified-option", label: "未分类昆虫或节肢动物", option: baseOptionById.unclassified },
            ],
          },
          {
            id: "arachnida-edit",
            label: "蛛形纲 Arachnida",
            children: [
              { id: "spiders-option", label: "蜘蛛目 Araneae", option: baseOptionById.spiders },
              { id: "scorpiones-option", label: "蝎目 Scorpiones", option: baseOptionById.scorpiones },
              { id: "acari-option", label: "蜱螨类 Acari", option: baseOptionById.acari },
              { id: "opiliones-option", label: "盲蛛目 Opiliones", option: baseOptionById.opiliones },
            ],
          },
          {
            id: "myriapoda-edit",
            label: "多足类 Myriapoda",
            children: [
              { id: "chilopoda-option", label: "唇足纲 Chilopoda / 蜈蚣", option: baseOptionById.chilopoda },
              { id: "diplopoda-option", label: "倍足纲 Diplopoda / 马陆", option: baseOptionById.diplopoda },
            ],
          },
          {
            id: "crustacea-edit",
            label: "甲壳类 Crustacea",
            children: [{ id: "isopoda-option", label: "等足目 Isopoda / 鼠妇", option: baseOptionById.isopoda }],
          },
        ],
      },
      {
        id: "chordata-edit",
        label: "脊索动物门 Chordata",
        children: [
          {
            id: "reptilia-edit",
            label: "爬行纲 Reptilia",
            children: [
              {
                id: "squamata-edit",
                label: "有鳞目 Squamata",
                children: [
                  { id: "snakes-option", label: "蛇亚目 Serpentes", option: baseOptionById.snakes },
                  { id: "lizards-option", label: "蜥蜴类 Lacertilia", option: baseOptionById.lizards },
                  { id: "geckos-option", label: "壁虎类 Gekkota", option: baseOptionById.geckos },
                ],
              },
              { id: "testudines-option", label: "龟鳖目 Testudines", option: baseOptionById.testudines },
            ],
          },
          {
            id: "aves-edit",
            label: "鸟纲 Aves",
            children: [
              { id: "passeriformes-option", label: "雀形目 Passeriformes", option: baseOptionById.passeriformes },
              { id: "columbiformes-option", label: "鸽形目 Columbiformes", option: baseOptionById.columbiformes },
              { id: "piciformes-option", label: "鴷形目 Piciformes", option: baseOptionById.piciformes },
              { id: "accipitriformes-option", label: "鹰形目 Accipitriformes", option: baseOptionById.accipitriformes },
              { id: "strigiformes-option", label: "鸮形目 Strigiformes", option: baseOptionById.strigiformes },
              { id: "anseriformes-option", label: "雁形目 Anseriformes", option: baseOptionById.anseriformes },
              { id: "charadriiformes-option", label: "鸻形目 Charadriiformes", option: baseOptionById.charadriiformes },
            ],
          },
        ],
      },
      {
        id: "mollusca-edit",
        label: "软体动物门 Mollusca",
        children: [
          {
            id: "gastropoda-edit",
            label: "腹足纲 Gastropoda",
            children: [
              { id: "snails-option", label: "蜗牛 待细分", option: baseOptionById.snails },
              { id: "slugs-option", label: "蛞蝓 待细分", option: baseOptionById.slugs },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "non-target-edit",
    label: "非目标记录",
    children: [
      { id: "landscape-records-option", label: "风景", option: baseOptionById["landscape-records"] },
      { id: "people-records-option", label: "人物", option: baseOptionById["people-records"] },
      { id: "plant-records-option", label: "植物 Plantae", option: baseOptionById["plant-records"] },
    ],
  },
];

export function cloneTaxonTree(nodes: TaxonNode[]): TaxonNode[] {
  return nodes.map((node) => ({ ...node, children: node.children ? cloneTaxonTree(node.children) : undefined }));
}

export function cloneClassificationTree(nodes: ClassificationTreeNode[]): ClassificationTreeNode[] {
  return nodes.map((node) => ({ ...node, children: node.children ? cloneClassificationTree(node.children) : undefined }));
}

export function flattenTaxa(nodes: TaxonNode[]): TaxonNode[] {
  return nodes.flatMap((node) => [node, ...flattenTaxa(node.children ?? [])]);
}

export function flattenTaxonPaths(
  nodes: TaxonNode[],
  parentPath: string[] = [],
): Array<{ id: string; label: string; path: string[] }> {
  return nodes.flatMap((node) => {
    const path = node.id === "all" ? [] : [...parentPath, node.label];
    return [{ id: node.id, label: node.label, path }, ...flattenTaxonPaths(node.children ?? [], path)];
  });
}

export function collectDefaultExpandedTaxa(nodes: TaxonNode[], depth = 1): string[] {
  return nodes.flatMap((node) => {
    if (!node.children || depth >= 3) return [];
    return [node.id, ...collectDefaultExpandedTaxa(node.children, depth + 1)];
  });
}

export function collectDefaultExpandedClassifications(nodes: ClassificationTreeNode[], depth = 1): string[] {
  return nodes.flatMap((node) => {
    if (!node.children || depth >= 3) return [];
    return [node.id, ...collectDefaultExpandedClassifications(node.children, depth + 1)];
  });
}

export function insertTaxonNode(nodes: TaxonNode[], parentId: string, child: TaxonNode): boolean {
  for (const node of nodes) {
    if (node.id === parentId) {
      node.children = [...(node.children ?? []), child];
      return true;
    }
    if (node.children && insertTaxonNode(node.children, parentId, child)) return true;
  }
  return false;
}

export function insertClassificationNode(
  nodes: ClassificationTreeNode[],
  parentId: string,
  child: ClassificationTreeNode,
): boolean {
  const normalizedParentId =
    parentId.endsWith("-edit") || parentId.endsWith("-option") ? parentId : `${parentId}-edit`;
  for (const node of nodes) {
    if (node.id === parentId || node.id === normalizedParentId || node.option?.id === parentId) {
      node.children = [...(node.children ?? []), child];
      return true;
    }
    if (node.children && insertClassificationNode(node.children, parentId, child)) return true;
  }
  return false;
}

export function optionFromCustomTaxon(entry: CustomTaxonEntry): ClassificationOption {
  return {
    id: entry.id,
    label: entry.taxonPath.join(" > "),
    branch: entry.branch,
    coarseCategory: entry.coarseCategory,
    taxonPath: entry.taxonPath,
    identificationStatus: entry.identificationStatus,
  };
}

export function buildTaxonomy(customTaxa: CustomTaxonEntry[]) {
  const taxonTree = cloneTaxonTree(baseTaxonTree);
  const classificationOptions = [...baseClassificationOptions, ...customTaxa.map(optionFromCustomTaxon)];
  const optionById = Object.fromEntries(classificationOptions.map((option) => [option.id, option])) as Record<
    string,
    ClassificationOption
  >;
  const classificationTree = cloneClassificationTree(baseClassificationTree);

  for (const entry of customTaxa) {
    const taxonPathKey = entry.taxonPath.join(" ");
    const taxonNode: TaxonNode = {
      id: entry.id,
      label: entry.label,
      match: (record) => record.taxonPath.join(" ") === taxonPathKey,
    };
    if (!insertTaxonNode(taxonTree, entry.parentId, taxonNode)) insertTaxonNode(taxonTree, "animalia", taxonNode);

    const classificationNode: ClassificationTreeNode = {
      id: `${entry.id}-option`,
      label: entry.label,
      option: optionById[entry.id],
    };
    if (!insertClassificationNode(classificationTree, entry.parentId, classificationNode)) {
      insertClassificationNode(classificationTree, "animalia-edit", classificationNode);
    }
  }

  return { taxonTree, classificationOptions, classificationTree };
}

export function optionIdForRecord(record: PhotoRecord, classificationOptions: ClassificationOption[]) {
  return (
    classificationOptions.find(
      (option) => option.taxonPath.join(" ") === record.taxonPath.join(" "),
    )?.id ??
    classificationOptions.find(
      (option) => option.coarseCategory === record.coarseCategory && option.branch === record.branch,
    )?.id ??
    "unclassified"
  );
}

export function taxonMatchesRecord(node: TaxonNode, record: PhotoRecord): boolean {
  return Boolean(node.match?.(record) || node.children?.some((child) => taxonMatchesRecord(child, record)));
}
