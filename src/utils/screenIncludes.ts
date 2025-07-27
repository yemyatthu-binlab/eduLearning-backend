export const screenIncludes = {
  cover: true,
  blank: true,
  video: { include: { clips: true } },
  slideShow: { include: { images: true } },
  document: true,
  accordion: { include: { items: true } },
  springList: { include: { items: true } },
  flashCard: { include: { items: true } },
  vocLessonPhoto: { include: { items: true } },
  vocLessonList: { include: { items: true } },
  questions: {
    include: {
      questions: {
        include: {
          trueFalseQuestion: true,
          multipleChoiceQuestion: true,
          imageChoiceQuestion: true,
          fillInTheBlankQuestion: true,
          fillInTheBlankImageQuestion: true,
          matchingQuizQuestion: {
            include: {
              leftOptions: true,
              rightOptions: true,
              correctPairs: true,
            },
          },
          rearrangeQuestion: {
            include: {
              words: true,
              correctOrder: true,
            },
          },
        },
      },
    },
  },
};
