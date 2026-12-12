"use client";

import dynamic from "next/dynamic";
import { useCallback, type ComponentType } from "react";
import { useProgress } from "@/lib/store";
import { ChallengeContext } from "./kit";

const Loading = () => (
  <div className="panel widget" style={{ minHeight: 320, display: "grid", placeItems: "center" }}>
    <p className="display" style={{ fontSize: "2rem" }}>LOADING THE PLAYGROUND…</p>
  </div>
);

const w = (loader: () => Promise<object>, name: string, props: Record<string, unknown> = {}) =>
  dynamic(
    () =>
      loader().then((m) => {
        const Comp = (m as Record<string, ComponentType<Record<string, unknown>>>)[name];
        const Bound = () => <Comp {...props} />;
        return Bound;
      }),
    { ssr: false, loading: Loading },
  );

const m1 = () => import("./m1");
const m2 = () => import("./m2");
const m3 = () => import("./m3");
const m4 = () => import("./m4");
const m5 = () => import("./m5");
const m6 = () => import("./m6");
const m7 = () => import("./m7");
const m8 = () => import("./m8");

/** One interactive explorer per curriculum lesson (code-split per module). */
export const WIDGETS: Record<string, ComponentType> = {
  "variables-and-types": w(m1, "OperatorLab"),
  "control-flow": w(m1, "RangeHopper"),
  functions: w(m1, "FunctionMachine"),
  "lists-dicts-sets": w(m1, "SearchRace"),
  "classes-and-objects": w(m1, "ObjectFactory"),
  "files-and-json": w(m1, "JsonMirror"),
  "big-o-analysis": w(m2, "GrowthChart"),
  "stacks-queues-deques": w(m2, "StackQueue"),
  "linked-lists": w(m2, "LinkedListViz"),
  recursion: w(m2, "RecursionTower"),
  "searching-and-hashing": w(m2, "BinarySearchViz"),
  "sorting-algorithms": w(m2, "SortViz"),
  "trees-and-heaps": w(m2, "BSTViz"),
  "graphs-bfs-dfs": w(m2, "GraphViz"),
  "numpy-arrays": w(m3, "ArrayOps"),
  "matrices-and-broadcasting": w(m3, "MatMulViz"),
  "random-and-probability": w(m3, "DiceLab"),
  "pandas-dataframes": w(m3, "TableLab"),
  "groupby-missing-binning": w(m3, "GroupByLab"),
  "plotting-matplotlib": w(m3, "ChartChooser"),
  "data-leakage": w(m4, "LeakageLab"),
  "cleaning-and-outliers": w(m4, "OutlierLab"),
  "missing-values": w(m4, "ImputeLab"),
  "feature-scaling": w(m4, "ScalerLab"),
  "encoding-categories": w(m4, "EncoderLab"),
  "feature-selection": w(m4, "FeatureSelectLab"),
  "transforms-and-pca": w(m4, "PCALab"),
  "numeric-features": w(m5, "TransformLab"),
  "bag-of-words": w(m5, "BowLab"),
  "tf-idf": w(m5, "TfidfLab"),
  "categorical-at-scale": w(m5, "HashBuckets"),
  "kmeans-features": w(m5, "KMeansLab", { mode: "features" }),
  "image-features": w(m5, "ConvMini"),
  "supervised-learning": w(m6, "OverfitLab"),
  "k-nearest-neighbours": w(m6, "KNNLab"),
  "linear-models": w(m6, "LineFitLab"),
  "naive-bayes": w(m6, "BayesLab"),
  "trees-and-ensembles": w(m6, "TreeSplitLab"),
  "neural-networks": w(m6, "NetForward"),
  clustering: w(m5, "KMeansLab", { mode: "clustering" }),
  "cross-validation-grid-search": w(m6, "KFoldLab"),
  "evaluation-metrics": w(m6, "ThresholdLab"),
  pipelines: w(m6, "PipelineLab"),
  "dynamic-programming": w(m7, "LcsTable"),
  "shortest-paths": w(m7, "DijkstraViz"),
  "reshape-and-stack": w(m7, "ReshapeLab"),
  "reading-writing-data": w(m7, "CsvLab"),
  discretization: w(m7, "BinningLab"),
  "regression-trees": w(m7, "RegTreeLab"),
  "support-vector-machines": w(m7, "SvmLab"),
  "training-neural-networks": w(m7, "XorTrainer"),
  "tokens-and-bpe": w(m8, "BpeLab"),
  "embeddings-and-semantic-search": w(m8, "EmbedSearch"),
  attention: w(m8, "AttentionLab"),
  "sampling-temperature": w(m8, "SamplingLab"),
  "retrieval-augmented-generation": w(m8, "RagLab"),
  "tool-calling-agents": w(m8, "AgentLab"),
  "prompt-injection-guardrails": w(m8, "GuardBot"),
};

const KEY = "learnfun-challenges";

export function LessonWidget({ slug }: { slug: string }) {
  const Widget = WIDGETS[slug];
  const addXp = useProgress((s) => s.addXp);
  const onDone = useCallback(() => {
    try {
      const won: string[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (won.includes(slug)) return;
      localStorage.setItem(KEY, JSON.stringify([...won, slug]));
      addXp(15);
    } catch {
      /* storage unavailable: no XP, no problem */
    }
  }, [slug, addXp]);
  if (!Widget) return null;
  return (
    <ChallengeContext.Provider value={onDone}>
      <Widget />
    </ChallengeContext.Provider>
  );
}
