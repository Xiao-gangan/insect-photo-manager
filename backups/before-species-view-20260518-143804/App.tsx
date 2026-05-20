import { ArrowLeft, Camera, ChevronRight, Database, ExternalLink, FileImage, FolderOpen, Save, Search, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { CustomTaxonEntry, IdentificationStatus, ManualOverride, ManualOverrides, PhotoIndex, PhotoRecord, TaxonNode } from "./types";

interface ClassificationOption {
  id: string;
  label: string;
  branch: string;
  coarseCategory: string;
  taxonPath: string[];
  identificationStatus: IdentificationStatus;
}

interface ClassificationTreeNode {
  id: string;
  label: string;
  option?: ClassificationOption;
  children?: ClassificationTreeNode[];
}

const baseTaxonTree: TaxonNode[] = [
  { id: "all", label: "全部记录", match: () => true },
  {
    id: "animalia",
    label: "动物界 Animalia",
    match: () => true,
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
];

const baseClassificationOptions: ClassificationOption[] = [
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
];

const baseOptionById = Object.fromEntries(baseClassificationOptions.map((option) => [option.id, option])) as Record<string, ClassificationOption>;

const baseClassificationTree: ClassificationTreeNode[] = [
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
];

function cloneTaxonTree(nodes: TaxonNode[]): TaxonNode[] {
  return nodes.map((node) => ({ ...node, children: node.children ? cloneTaxonTree(node.children) : undefined }));
}

function cloneClassificationTree(nodes: ClassificationTreeNode[]): ClassificationTreeNode[] {
  return nodes.map((node) => ({ ...node, children: node.children ? cloneClassificationTree(node.children) : undefined }));
}

function flattenTaxa(nodes: TaxonNode[]): TaxonNode[] {
  return nodes.flatMap((node) => [node, ...flattenTaxa(node.children ?? [])]);
}

function flattenTaxonPaths(nodes: TaxonNode[], parentPath: string[] = []): Array<{ id: string; label: string; path: string[] }> {
  return nodes.flatMap((node) => {
    const path = node.id === "all" ? [] : [...parentPath, node.label];
    return [{ id: node.id, label: node.label, path }, ...flattenTaxonPaths(node.children ?? [], path)];
  });
}

function collectDefaultExpandedTaxa(nodes: TaxonNode[], depth = 1): string[] {
  return nodes.flatMap((node) => {
    if (!node.children || depth >= 3) return [];
    return [node.id, ...collectDefaultExpandedTaxa(node.children, depth + 1)];
  });
}

function collectDefaultExpandedClassifications(nodes: ClassificationTreeNode[], depth = 1): string[] {
  return nodes.flatMap((node) => {
    if (!node.children || depth >= 3) return [];
    return [node.id, ...collectDefaultExpandedClassifications(node.children, depth + 1)];
  });
}

function insertTaxonNode(nodes: TaxonNode[], parentId: string, child: TaxonNode): boolean {
  for (const node of nodes) {
    if (node.id === parentId) {
      node.children = [...(node.children ?? []), child];
      return true;
    }
    if (node.children && insertTaxonNode(node.children, parentId, child)) return true;
  }
  return false;
}

function insertClassificationNode(nodes: ClassificationTreeNode[], parentId: string, child: ClassificationTreeNode): boolean {
  const normalizedParentId = parentId.endsWith("-edit") || parentId.endsWith("-option") ? parentId : `${parentId}-edit`;
  for (const node of nodes) {
    if (node.id === parentId || node.id === normalizedParentId || node.option?.id === parentId) {
      node.children = [...(node.children ?? []), child];
      return true;
    }
    if (node.children && insertClassificationNode(node.children, parentId, child)) return true;
  }
  return false;
}

function optionFromCustomTaxon(entry: CustomTaxonEntry): ClassificationOption {
  return {
    id: entry.id,
    label: entry.taxonPath.join(" > "),
    branch: entry.branch,
    coarseCategory: entry.coarseCategory,
    taxonPath: entry.taxonPath,
    identificationStatus: entry.identificationStatus,
  };
}

function buildTaxonomy(customTaxa: CustomTaxonEntry[]) {
  const taxonTree = cloneTaxonTree(baseTaxonTree);
  const classificationOptions = [...baseClassificationOptions, ...customTaxa.map(optionFromCustomTaxon)];
  const optionById = Object.fromEntries(classificationOptions.map((option) => [option.id, option])) as Record<string, ClassificationOption>;
  const classificationTree = cloneClassificationTree(baseClassificationTree);

  for (const entry of customTaxa) {
    const taxonPathKey = entry.taxonPath.join("\u0000");
    const taxonNode: TaxonNode = {
      id: entry.id,
      label: entry.label,
      match: (record) => record.taxonPath.join("\u0000") === taxonPathKey,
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

function optionIdForRecord(record: PhotoRecord, classificationOptions: ClassificationOption[]) {
  return (
    classificationOptions.find((option) => option.taxonPath.join("\u0000") === record.taxonPath.join("\u0000"))?.id ??
    classificationOptions.find((option) => option.coarseCategory === record.coarseCategory && option.branch === record.branch)?.id ??
    "unclassified"
  );
}

function applyOverrides(records: PhotoRecord[], overrides: ManualOverrides) {
  return records.map((record) => ({ ...record, ...(overrides[record.id] ?? {}) }));
}

function taxonMatchesRecord(node: TaxonNode, record: PhotoRecord): boolean {
  return Boolean(node.match?.(record) || node.children?.some((child) => taxonMatchesRecord(child, record)));
}

function formatDate(value: string) {
  if (!value) return "未记录时间";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function exifSummary(record: PhotoRecord) {
  return [record.fNumber, record.exposureTime, record.iso ? `ISO ${record.iso}` : "", record.focalLength].filter(Boolean).join(" · ");
}

function formatCameraModel(model: string) {
  return model.replace(/^NIKON CORPORATION\s+/i, "").replace(/^Canon\s+/i, "").replace(/^SONY\s+/i, "Sony ").trim();
}

function sourceUrl(targetPath: string) {
  return `/source-file?path=${encodeURIComponent(targetPath)}`;
}

function renderTaxonLabel(label: string) {
  return label.split(/([A-Za-z][A-Za-z.-]*)/g).map((part, index) =>
    /^[A-Za-z][A-Za-z.-]*$/.test(part) ? (
      <span className="latin-text" key={`${part}-${index}`}>
        {part}
      </span>
    ) : (
      <span key={`${part}-${index}`}>{part}</span>
    ),
  );
}

function renderSidebarTaxonLabel(label: string) {
  const latinMatches = label.match(/[A-Za-z][A-Za-z.-]*/g) ?? [];
  if (!latinMatches.length) return <span>{label}</span>;
  const latinText = latinMatches.join(" ");
  const commonText = label.replace(/[A-Za-z][A-Za-z.-]*/g, "").replace(/\s+/g, " ").trim();
  return (
    <span className="taxon-label-lines">
      <span>{commonText}</span>
      <span className="latin-text">{latinText}</span>
    </span>
  );
}

function TaxonList({
  nodes,
  activeId,
  records,
  onSelect,
  expandedIds,
  onToggle,
  depth = 0,
}: {
  nodes: TaxonNode[];
  activeId: string;
  records: PhotoRecord[];
  onSelect: (id: string) => void;
  expandedIds: Set<string>;
  onToggle: (id: string) => void;
  depth?: number;
}) {
  return (
    <div className="taxon-list">
      {nodes.map((node) => {
        const count = records.filter((record) => taxonMatchesRecord(node, record)).length;
        const hasChildren = Boolean(node.children?.length);
        const isExpanded = expandedIds.has(node.id);
        return (
          <div key={node.id}>
            <button
              className={`taxon-button ${activeId === node.id ? "active" : ""}`}
              style={{ paddingLeft: `${12 + depth * 18}px` }}
              onClick={() => {
                onSelect(node.id);
                if (hasChildren) onToggle(node.id);
              }}
              type="button"
            >
              <span className="taxon-label">
                <span className={`node-chevron ${hasChildren ? "" : "empty"} ${isExpanded ? "expanded" : ""}`}>
                  <ChevronRight size={14} />
                </span>
                {renderSidebarTaxonLabel(node.label)}
              </span>
              <span>{count}</span>
            </button>
            {node.children && isExpanded ? (
              <TaxonList
                nodes={node.children}
                activeId={activeId}
                records={records}
                onSelect={onSelect}
                expandedIds={expandedIds}
                onToggle={onToggle}
                depth={depth + 1}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function ClassificationTreePicker({
  nodes,
  selectedId,
  expandedIds,
  onToggle,
  onSelect,
  depth = 0,
}: {
  nodes: ClassificationTreeNode[];
  selectedId: string;
  expandedIds: Set<string>;
  onToggle: (id: string) => void;
  onSelect: (option: ClassificationOption) => void;
  depth?: number;
}) {
  return (
    <div className={depth === 0 ? "classification-picker" : "classification-picker-nested"}>
      {nodes.map((node) => {
        const hasChildren = Boolean(node.children?.length);
        const isExpanded = expandedIds.has(node.id);
        const isSelected = node.option?.id === selectedId;
        return (
          <div key={node.id}>
            <button
              className={`classification-node ${isSelected ? "selected" : ""}`}
              style={{ paddingLeft: `${10 + depth * 17}px` }}
              type="button"
              onClick={() => {
                if (node.option) onSelect(node.option);
                if (hasChildren) onToggle(node.id);
              }}
            >
              <span className={`node-chevron ${hasChildren ? "" : "empty"} ${isExpanded ? "expanded" : ""}`}>
                <ChevronRight size={14} />
              </span>
              <span>{renderTaxonLabel(node.label)}</span>
            </button>
            {node.children && isExpanded ? (
              <ClassificationTreePicker
                nodes={node.children}
                selectedId={selectedId}
                expandedIds={expandedIds}
                onToggle={onToggle}
                onSelect={onSelect}
                depth={depth + 1}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function PhotoCard({ record, onSelect }: { record: PhotoRecord; onSelect: (record: PhotoRecord) => void }) {
  return (
    <article className="photo-card">
      <button className="photo-card-main" onClick={() => onSelect(record)} type="button">
        <img src={record.thumbnailPath} alt={record.commonName} loading="lazy" />
        <div className="card-content">
          <div className="card-title-row">
            <h3>{record.commonName}</h3>
            <span className={`status status-${record.identificationStatus}`}>{record.identificationStatus}</span>
          </div>
          <p className="taxon-path">{record.taxonPath.join(" > ")}</p>
          <p>{formatDate(record.capturedAt)}</p>
          <p>{record.cameraModel ? formatCameraModel(record.cameraModel) : "相机型号未读取"}</p>
          <p>{exifSummary(record) || "EXIF 待读取"}</p>
        </div>
      </button>
      <div className="card-actions">
        <a href={sourceUrl(record.jpgSourcePath)} target="_blank" rel="noreferrer">
          <FileImage size={15} />
          查看 JPG
        </a>
        <a
          aria-disabled={!record.rawSourcePath}
          href={record.rawSourcePath ? sourceUrl(record.rawSourcePath) : undefined}
          onClick={(event) => {
            if (!record.rawSourcePath) event.preventDefault();
          }}
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLink size={15} />
          打开 RAW
        </a>
      </div>
    </article>
  );
}

function DetailView({
  record,
  classificationOptions,
  classificationTree,
  onBack,
  onSaveOverride,
}: {
  record: PhotoRecord;
  classificationOptions: ClassificationOption[];
  classificationTree: ClassificationTreeNode[];
  onBack: () => void;
  onSaveOverride: (id: string, override: ManualOverride) => Promise<void>;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [expandedClassifications, setExpandedClassifications] = useState<Set<string>>(
    () => new Set(collectDefaultExpandedClassifications(classificationTree)),
  );
  const [form, setForm] = useState({
    commonName: record.commonName,
    scientificName: record.scientificName,
    classificationId: optionIdForRecord(record, classificationOptions),
    identificationStatus: record.identificationStatus,
    location: record.location,
    notes: record.notes,
    isFeatured: record.isFeatured,
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setIsEditing(false);
    setForm({
      commonName: record.commonName,
      scientificName: record.scientificName,
      classificationId: optionIdForRecord(record, classificationOptions),
      identificationStatus: record.identificationStatus,
      location: record.location,
      notes: record.notes,
      isFeatured: record.isFeatured,
    });
  }, [classificationOptions, record]);

  useEffect(() => {
    setExpandedClassifications((current) => new Set([...current, ...collectDefaultExpandedClassifications(classificationTree)]));
  }, [classificationTree]);

  const selectedClassification = classificationOptions.find((option) => option.id === form.classificationId) ?? classificationOptions[0];

  const chooseClassification = (nextOption: ClassificationOption) => {
    setForm((current) => ({
      ...current,
      classificationId: nextOption.id,
      identificationStatus: nextOption.identificationStatus,
    }));
  };

  const toggleClassification = (id: string) => {
    setExpandedClassifications((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSaveOverride(record.id, {
        commonName: form.commonName.trim() || record.commonName,
        scientificName: form.scientificName.trim(),
        branch: selectedClassification.branch,
        coarseCategory: selectedClassification.coarseCategory,
        taxonPath: selectedClassification.taxonPath,
        identificationStatus: form.identificationStatus,
        location: form.location.trim(),
        notes: form.notes.trim(),
        isFeatured: form.isFeatured,
      });
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="photo-detail-page">
      <div className="detail-page-top">
        <button className="back-button" type="button" onClick={onBack}>
          <ArrowLeft size={17} />
          返回图库
        </button>
      </div>
      <div className="detail-header">
        <div>
          <p className="eyebrow">照片档案</p>
          <h2>{record.commonName}</h2>
        </div>
        <div className="detail-header-actions">
          <button type="button" onClick={() => setIsEditing((value) => !value)}>
            {isEditing ? "取消编辑" : "编辑"}
          </button>
        </div>
      </div>
      <div className="detail-page-grid">
        <div className="detail-media-column">
          <img className="detail-image" src={record.previewPath} alt={record.commonName} />
          <div className="detail-actions">
            <a href={sourceUrl(record.jpgSourcePath)} target="_blank" rel="noreferrer">
              <FolderOpen size={16} />
              查看 JPG 源文件
            </a>
            <a
              aria-disabled={!record.rawSourcePath}
              href={record.rawSourcePath ? sourceUrl(record.rawSourcePath) : undefined}
              onClick={(event) => {
                if (!record.rawSourcePath) event.preventDefault();
              }}
              target="_blank"
              rel="noreferrer"
            >
              <FolderOpen size={16} />
              打开 RAW 源文件
            </a>
          </div>
        </div>

        <div className="detail-info-column">
          {isEditing ? (
            <form className="edit-form" onSubmit={(event) => event.preventDefault()}>
              <label>
                中文名
                <input
                  value={form.commonName}
                  onChange={(event) => setForm((current) => ({ ...current, commonName: event.target.value }))}
                  placeholder="例如：兰花螳螂"
                />
              </label>
              <label>
                拉丁学名
                <input
                  className="scientific-input"
                  value={form.scientificName}
                  onChange={(event) => setForm((current) => ({ ...current, scientificName: event.target.value }))}
                  placeholder="例如：Hymenopus coronatus"
                />
              </label>
              <label>
                分类下拉树
                <ClassificationTreePicker
                  nodes={classificationTree}
                  selectedId={form.classificationId}
                  expandedIds={expandedClassifications}
                  onToggle={toggleClassification}
                  onSelect={chooseClassification}
                />
              </label>
              <label>
                鉴定状态
                <select
                  value={form.identificationStatus}
                  onChange={(event) => setForm((current) => ({ ...current, identificationStatus: event.target.value as IdentificationStatus }))}
                >
                  <option value="待鉴定">待鉴定</option>
                  <option value="疑似">疑似</option>
                  <option value="粗分类">粗分类</option>
                  <option value="已鉴定">已鉴定</option>
                </select>
              </label>
              <label>
                地点
                <input
                  value={form.location}
                  onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))}
                  placeholder="例如：校园草丛"
                />
              </label>
              <label>
                备注
                <textarea
                  value={form.notes}
                  onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
                  placeholder="行为、环境、鉴定依据等"
                  rows={4}
                />
              </label>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(event) => setForm((current) => ({ ...current, isFeatured: event.target.checked }))}
                />
                标记为精选
              </label>
              <button className="save-button" type="button" onClick={handleSave} disabled={isSaving}>
                <Save size={16} />
                {isSaving ? "保存中..." : "保存修改"}
              </button>
            </form>
          ) : null}
          <dl className="detail-grid">
            <div>
              <dt>粗分类</dt>
              <dd>
                <span className="category-badge">{record.coarseCategory}</span>
              </dd>
            </div>
            <div>
              <dt>鉴定状态</dt>
              <dd>
                <span className={`status status-${record.identificationStatus}`}>{record.identificationStatus}</span>
              </dd>
            </div>
            <div>
              <dt>拉丁学名</dt>
              <dd className="scientific-name">{record.scientificName || "待补充"}</dd>
            </div>
            <div>
              <dt>分类路径</dt>
              <dd>{record.taxonPath.join(" > ")}</dd>
            </div>
            <div>
              <dt>拍摄时间</dt>
              <dd>{formatDate(record.capturedAt)}</dd>
            </div>
            <div>
              <dt>相机</dt>
              <dd>{record.cameraModel ? formatCameraModel(record.cameraModel) : "未读取"}</dd>
            </div>
            <div>
              <dt>镜头</dt>
              <dd>{record.lensModel || "待补充"}</dd>
            </div>
            <div>
              <dt>光圈</dt>
              <dd>{record.fNumber || "未读取"}</dd>
            </div>
            <div>
              <dt>快门</dt>
              <dd>{record.exposureTime || "未读取"}</dd>
            </div>
            <div>
              <dt>ISO</dt>
              <dd>{record.iso || "未读取"}</dd>
            </div>
            <div>
              <dt>焦段</dt>
              <dd>{record.focalLength || "未读取"}</dd>
            </div>
            <div>
              <dt>地点</dt>
              <dd>{record.location || "待补充"}</dd>
            </div>
            <div>
              <dt>备注</dt>
              <dd>{record.notes || "待补充"}</dd>
            </div>
          </dl>
          <div className="path-box">
            <strong>JPG</strong>
            <span>{record.jpgSourcePath}</span>
          </div>
          {record.rawSourcePath ? (
            <div className="path-box">
              <strong>RAW</strong>
              <span>{record.rawSourcePath}</span>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function TaxonomyManager({
  entries,
  taxonTree,
  onSave,
  onBack,
}: {
  entries: CustomTaxonEntry[];
  taxonTree: TaxonNode[];
  onSave: (entries: CustomTaxonEntry[]) => Promise<void>;
  onBack: () => void;
}) {
  const parentChoices = useMemo(() => flattenTaxonPaths(taxonTree).filter((node) => node.id !== "all"), [taxonTree]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    parentId: "animalia",
    commonName: "",
    scientificName: "",
    branch: "arthropods",
    coarseCategory: "",
    identificationStatus: "待鉴定" as IdentificationStatus,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const visibleParentChoices = parentChoices.filter((choice) => choice.id !== editingId);
  const selectedParent = visibleParentChoices.find((choice) => choice.id === form.parentId) ?? visibleParentChoices[0];
  const displayLabel = [form.commonName.trim(), form.scientificName.trim()].filter(Boolean).join(" ");
  const previewPath = [...(selectedParent?.path ?? []), displayLabel || "新分类"];

  const resetForm = () => {
    setEditingId(null);
    setForm({
      parentId: "animalia",
      commonName: "",
      scientificName: "",
      branch: "arthropods",
      coarseCategory: "",
      identificationStatus: "待鉴定",
    });
    setError("");
  };

  const editEntry = (entry: CustomTaxonEntry) => {
    setEditingId(entry.id);
    setForm({
      parentId: entry.parentId,
      commonName: entry.commonName,
      scientificName: entry.scientificName,
      branch: entry.branch,
      coarseCategory: entry.coarseCategory,
      identificationStatus: entry.identificationStatus,
    });
    setError("");
  };

  const saveEntry = async () => {
    const commonName = form.commonName.trim();
    const scientificName = form.scientificName.trim();
    if (!commonName) {
      setError("请先填写中文名。");
      return;
    }

    const parent = selectedParent ?? parentChoices[0];
    const label = [commonName, scientificName].filter(Boolean).join(" ");
    const nextEntry: CustomTaxonEntry = {
      id: editingId ?? `custom-${Date.now()}`,
      parentId: parent.id,
      commonName,
      scientificName,
      label,
      branch: form.branch,
      coarseCategory: form.coarseCategory.trim() || commonName,
      taxonPath: [...parent.path, label],
      identificationStatus: form.identificationStatus,
    };
    const nextEntries = editingId ? entries.map((entry) => (entry.id === editingId ? nextEntry : entry)) : [...entries, nextEntry];

    setIsSaving(true);
    try {
      await onSave(nextEntries);
      resetForm();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "保存失败");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="taxonomy-manager">
      <div className="detail-page-top">
        <button className="back-button" type="button" onClick={onBack}>
          <ArrowLeft size={17} />
          返回图库
        </button>
      </div>

      <div className="section-heading">
        <div>
          <p className="eyebrow">Taxonomy Editor</p>
          <h2>分类目录管理</h2>
        </div>
        <p>{entries.length} 个自定义目录</p>
      </div>

      <div className="taxonomy-editor-grid">
        <form className="edit-form taxonomy-form" onSubmit={(event) => event.preventDefault()}>
          <label>
            上级目录
            <select value={form.parentId} onChange={(event) => setForm((current) => ({ ...current, parentId: event.target.value }))}>
              {visibleParentChoices.map((choice) => (
                <option key={choice.id} value={choice.id}>
                  {choice.path.join(" > ") || choice.label}
                </option>
              ))}
            </select>
          </label>

          <div className="two-column-form">
            <label>
              中文名
              <input
                value={form.commonName}
                onChange={(event) => setForm((current) => ({ ...current, commonName: event.target.value }))}
                placeholder="例如：兰花螳螂"
              />
            </label>
            <label>
              拉丁名
              <input
                className="scientific-input"
                value={form.scientificName}
                onChange={(event) => setForm((current) => ({ ...current, scientificName: event.target.value }))}
                placeholder="例如：Hymenopus coronatus"
              />
            </label>
          </div>

          <div className="two-column-form">
            <label>
              分支
              <select value={form.branch} onChange={(event) => setForm((current) => ({ ...current, branch: event.target.value }))}>
                <option value="arthropods">节肢动物</option>
                <option value="reptiles">爬行动物</option>
                <option value="birds">鸟类</option>
                <option value="mollusks">软体动物</option>
                <option value="uncategorized">待分类</option>
              </select>
            </label>
            <label>
              粗分类显示
              <input
                value={form.coarseCategory}
                onChange={(event) => setForm((current) => ({ ...current, coarseCategory: event.target.value }))}
                placeholder="留空则使用中文名"
              />
            </label>
          </div>

          <label>
            默认鉴定状态
            <select
              value={form.identificationStatus}
              onChange={(event) => setForm((current) => ({ ...current, identificationStatus: event.target.value as IdentificationStatus }))}
            >
              <option value="待鉴定">待鉴定</option>
              <option value="疑似">疑似</option>
              <option value="粗分类">粗分类</option>
              <option value="已鉴定">已鉴定</option>
            </select>
          </label>

          <div className="taxonomy-preview">
            <span>路径预览</span>
            <strong>{previewPath.join(" > ")}</strong>
          </div>

          {error ? <div className="form-error">{error}</div> : null}

          <div className="form-actions">
            <button className="save-button" type="button" onClick={saveEntry} disabled={isSaving}>
              <Save size={16} />
              {isSaving ? "保存中..." : editingId ? "保存编辑" : "添加目录"}
            </button>
            {editingId ? (
              <button type="button" onClick={resetForm}>
                取消编辑
              </button>
            ) : null}
          </div>
        </form>

        <div className="custom-taxon-list">
          {entries.length ? (
            entries.map((entry) => (
              <article className="custom-taxon-card" key={entry.id}>
                <div>
                  <h3>
                    <span>{entry.commonName}</span>
                    {entry.scientificName ? <span className="latin-text">{entry.scientificName}</span> : null}
                  </h3>
                  <p>{entry.taxonPath.join(" > ")}</p>
                </div>
                <button type="button" onClick={() => editEntry(entry)}>
                  编辑
                </button>
              </article>
            ))
          ) : (
            <div className="empty-state">还没有自定义目录。先从左侧表单添加一个下级分类。</div>
          )}
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [index, setIndex] = useState<PhotoIndex | null>(null);
  const [overrides, setOverrides] = useState<ManualOverrides>({});
  const [customTaxa, setCustomTaxa] = useState<CustomTaxonEntry[]>([]);
  const [activeTaxon, setActiveTaxon] = useState("all");
  const [expandedTaxa, setExpandedTaxa] = useState<Set<string>>(() => new Set(collectDefaultExpandedTaxa(baseTaxonTree)));
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(() => new URLSearchParams(window.location.search).get("photo"));
  const [notice, setNotice] = useState("");
  const [viewMode, setViewMode] = useState<"gallery" | "taxonomy">("gallery");

  useEffect(() => {
    Promise.all([
      fetch("/data/photo-index.json").then((response) => {
        if (!response.ok) throw new Error("请先运行 npm.cmd run generate:library 生成图鉴索引");
        return response.json() as Promise<PhotoIndex>;
      }),
      fetch("/api/manual-overrides").then((response) => {
        if (!response.ok) return {};
        return response.json() as Promise<ManualOverrides>;
      }),
      fetch("/api/custom-taxonomy").then((response) => {
        if (!response.ok) return [];
        return response.json() as Promise<CustomTaxonEntry[]>;
      }),
    ])
      .then(([nextIndex, nextOverrides, nextCustomTaxa]) => {
        setIndex(nextIndex);
        setOverrides(nextOverrides);
        setCustomTaxa(nextCustomTaxa);
      })
      .catch((error) => setNotice(error instanceof Error ? error.message : "索引加载失败"));
  }, []);

  const taxonomy = useMemo(() => buildTaxonomy(customTaxa), [customTaxa]);
  const flatTaxa = useMemo(() => flattenTaxa(taxonomy.taxonTree), [taxonomy.taxonTree]);
  const activeNode = flatTaxa.find((node) => node.id === activeTaxon) ?? flatTaxa[0];
  const records = useMemo(() => applyOverrides(index?.records ?? [], overrides), [index, overrides]);
  const selectedRecord = selectedId ? records.find((record) => record.id === selectedId) ?? null : null;

  useEffect(() => {
    const handlePopState = () => setSelectedId(new URLSearchParams(window.location.search).get("photo"));
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    setExpandedTaxa((current) => new Set([...current, ...collectDefaultExpandedTaxa(taxonomy.taxonTree)]));
  }, [taxonomy.taxonTree]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return records.filter((record) => {
      const matchesTaxon = taxonMatchesRecord(activeNode, record);
      if (!matchesTaxon) return false;
      if (!normalizedQuery) return true;
      return [record.title, record.commonName, record.scientificName, record.coarseCategory, record.taxonPath.join(" "), record.cameraModel]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [activeNode, query, records]);

  const saveOverride = async (id: string, override: ManualOverride) => {
    const response = await fetch("/api/manual-overrides", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, override }),
    });
    const payload = (await response.json().catch(() => null)) as { overrides?: ManualOverrides; error?: string } | null;
    if (!response.ok) throw new Error(payload?.error ?? "保存失败");
    const nextOverrides = payload?.overrides ?? { ...overrides, [id]: override };
    setOverrides(nextOverrides);
    setNotice("修改已保存到 data/manual-overrides.json。");
  };

  const saveCustomTaxa = async (entries: CustomTaxonEntry[]) => {
    const response = await fetch("/api/custom-taxonomy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entries }),
    });
    const payload = (await response.json().catch(() => null)) as { entries?: CustomTaxonEntry[]; error?: string } | null;
    if (!response.ok) throw new Error(payload?.error ?? "分类保存失败");
    const nextEntries = payload?.entries ?? entries;
    setCustomTaxa(nextEntries);
    setNotice("分类目录已保存到 data/custom-taxonomy.json。");
  };

  const openRecord = (record: PhotoRecord) => {
    const url = new URL(window.location.href);
    url.searchParams.set("photo", record.id);
    window.history.pushState({}, "", url);
    setSelectedId(record.id);
    setViewMode("gallery");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeRecord = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete("photo");
    window.history.pushState({}, "", url);
    setSelectedId(null);
  };

  const openTaxonomyManager = () => {
    closeRecord();
    setViewMode("taxonomy");
  };

  const toggleTaxon = (id: string) => {
    setExpandedTaxa((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Macro Bio Atlas</p>
          <h1>小甘的生物图鉴</h1>
        </div>
        <div className="stats-strip">
          <span>
            <Database size={16} />
            {index?.totalJpg ?? 0} JPG
          </span>
          <span>
            <Camera size={16} />
            {index?.rawPairs ?? 0} RAW 配对
          </span>
          <span>
            <Sparkles size={16} />
            {filtered.length} 当前结果
          </span>
          <button type="button" onClick={viewMode === "taxonomy" ? () => setViewMode("gallery") : openTaxonomyManager}>
            {viewMode === "taxonomy" ? "返回图库" : "分类管理"}
          </button>
        </div>
      </header>

      {notice ? <div className="notice">{notice}</div> : null}

      <main className="layout">
        <aside className="sidebar">
          <div className="search-box">
            <Search size={17} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索名称、分类、相机..." />
          </div>
          <TaxonList
            nodes={taxonomy.taxonTree}
            activeId={activeTaxon}
            records={records}
            onSelect={setActiveTaxon}
            expandedIds={expandedTaxa}
            onToggle={toggleTaxon}
          />
        </aside>

        {viewMode === "taxonomy" ? (
          <TaxonomyManager entries={customTaxa} taxonTree={taxonomy.taxonTree} onSave={saveCustomTaxa} onBack={() => setViewMode("gallery")} />
        ) : selectedRecord ? (
          <DetailView
            record={selectedRecord}
            classificationOptions={taxonomy.classificationOptions}
            classificationTree={taxonomy.classificationTree}
            onBack={closeRecord}
            onSaveOverride={saveOverride}
          />
        ) : (
          <section className="gallery">
            <div className="section-heading">
              <div>
                <p className="eyebrow">当前分类</p>
                <h2>{activeNode.label}</h2>
              </div>
              <p>{filtered.length} 张照片</p>
            </div>

            <div className="photo-grid">
              {filtered.map((record) => (
                <PhotoCard key={record.id} record={record} onSelect={openRecord} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
