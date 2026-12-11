import type { Book, BookId } from "./types";

/**
 * The reference books behind the curriculum. LearnFun lessons are original explanations that
 * follow these books' topic order; each lesson points to the matching chapter for deeper study.
 * Links go to official pages or the authors' free online editions only.
 */
export const BOOKS: Record<BookId, Book> = {
  "miller-pythonds": {
    id: "miller-pythonds",
    title: "Problem Solving with Algorithms and Data Structures Using Python (2nd ed.)",
    authors: "Brad Miller & David Ranum",
    publisher: "Franklin, Beedle & Associates; free interactive edition on Runestone Academy",
    url: "https://runestone.academy/ns/books/published/pythonds/index.html",
    freeOnline: true,
    covers: "Python review, algorithm analysis, stacks, queues, linked lists, recursion, searching, sorting, trees",
  },
  "goodrich-dsa": {
    id: "goodrich-dsa",
    title: "Data Structures and Algorithms in Python",
    authors: "Michael T. Goodrich, Roberto Tamassia & Michael H. Goldwasser",
    publisher: "Wiley",
    url: "https://www.wiley.com/en-us/Data+Structures+and+Algorithms+in+Python-p-9781118290279",
    freeOnline: false,
    covers: "Python primer, OOP, analysis, recursion, arrays, linked lists, trees, heaps, hash tables, search trees, sorting, graphs",
  },
  "klein-data-analysis": {
    id: "klein-data-analysis",
    title: "Python Data Analysis Tutorial (NumPy, Matplotlib, Pandas)",
    authors: "Bernd Klein",
    publisher: "Bodenseo; free online at python-course.eu",
    url: "https://python-course.eu/numerical-programming/",
    freeOnline: true,
    covers: "NumPy arrays and operations, random numbers and probability, Matplotlib, Pandas, groupby, NaN handling, binning",
  },
  "brownlee-data-prep": {
    id: "brownlee-data-prep",
    title: "Data Preparation for Machine Learning",
    authors: "Jason Brownlee",
    publisher: "Machine Learning Mastery",
    url: "https://machinelearningmastery.com/data-preparation-for-machine-learning/",
    freeOnline: false,
    covers: "Data leakage, cleaning, outliers, imputation, feature selection, scaling, encoding, distribution transforms, dimensionality reduction",
  },
  "zheng-feature-eng": {
    id: "zheng-feature-eng",
    title: "Feature Engineering for Machine Learning",
    authors: "Alice Zheng & Amanda Casari",
    publisher: "O'Reilly Media (code on GitHub)",
    url: "https://github.com/alicezheng/feature-engineering-book",
    freeOnline: false,
    covers: "Numeric features, text and tf-idf, categorical variables, PCA, k-means featurization, image features",
  },
  "muller-intro-ml": {
    id: "muller-intro-ml",
    title: "Introduction to Machine Learning with Python",
    authors: "Andreas C. Müller & Sarah Guido",
    publisher: "O'Reilly Media (notebooks on GitHub)",
    url: "https://github.com/amueller/introduction_to_ml_with_python",
    freeOnline: false,
    covers: "Supervised and unsupervised learning, preprocessing, feature engineering, evaluation, pipelines, text data",
  },
  "klein-python-ml": {
    id: "klein-python-ml",
    title: "Machine Learning with Python Tutorial",
    authors: "Bernd Klein",
    publisher: "Bodenseo; free online at python-course.eu",
    url: "https://python-course.eu/machine-learning/",
    freeOnline: true,
    covers: "ML terminology, metrics, k-nearest neighbours, neural networks from scratch, naive Bayes, regression trees",
  },
};
