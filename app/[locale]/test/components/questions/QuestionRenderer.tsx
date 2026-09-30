'use client';
import type { Question, Answer } from '../../lib/types';
import { ChoiceQuestion } from './ChoiceQuestion';
import { SliderQuestion } from './SliderQuestion';
import { MultiSelectQuestion } from './MultiSelectQuestion';
import { MultiSelectScenarioQuestion } from './MultiSelectScenarioQuestion';
import { ScenarioQuestion } from './ScenarioQuestion';
import { RankPrioritiesQuestion } from './RankPrioritiesQuestion';
import { DatePickerQuestion } from './DatePickerQuestion';
import { TextInputQuestion } from './TextInputQuestion';
import { useLocale } from '../../../../../components/i18n/LocaleProvider';
import { pick } from '../../../../../lib/i18n';

const STR = {
  fr: { unknown: 'Type de question inconnu :' },
  en: { unknown: 'Unknown question type:' },
};

/**
 * v9.2 : formulation neutre par défaut, on ne fait plus d'accord de genre.
 * Le texte source utilise "ton partenaire" partout.
 */
export function QuestionRenderer({
  question,
  current,
  onAnswer,
}: {
  question: Question;
  current?: Answer;
  onAnswer: (a: Omit<Answer, 'answeredAt' | 'questionId'>) => void;
}) {
  const locale = useLocale();
  const s = pick(STR, locale);
  switch (question.type) {
    case 'choice':
      return <ChoiceQuestion question={question} current={current} onAnswer={onAnswer} />;
    case 'slider':
      return <SliderQuestion question={question} current={current} onAnswer={onAnswer} />;
    case 'multi_select':
      return <MultiSelectQuestion question={question} current={current} onAnswer={onAnswer} />;
    case 'multi_select_scenario':
      return (
        <MultiSelectScenarioQuestion
          question={question}
          current={current}
          onAnswer={onAnswer}
        />
      );
    case 'scenario':
      return <ScenarioQuestion question={question} current={current} onAnswer={onAnswer} />;
    case 'rank_priorities':
      return (
        <RankPrioritiesQuestion question={question} current={current} onAnswer={onAnswer} />
      );
    case 'date_picker':
      return <DatePickerQuestion question={question} current={current} onAnswer={onAnswer} />;
    case 'text_input':
      return <TextInputQuestion question={question} current={current} onAnswer={onAnswer} />;
    default:
      return <p className="text-red-500">{s.unknown} {question.type}</p>;
  }
}
