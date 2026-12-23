import { getTopicById } from '@/data/topics';
import { TopicCard } from '@/components/common/TopicCard';
import { useProgress } from '@/hooks/useProgress';

interface RelatedTopicsProps {
  topicIds: string[];
  title?: string;
}

export function RelatedTopics({ topicIds, title = 'Related Concepts' }: RelatedTopicsProps) {
  const { isTopicComplete } = useProgress();
  const topics = topicIds
    .map((id) => getTopicById(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  if (topics.length === 0) return null;

  return (
    <section id="related-concepts" className="space-y-3">
      <h2 className="text-base font-semibold text-[#F4F4F5]">{title}</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((topic) => (
          <TopicCard key={topic.id} topic={topic} completed={isTopicComplete(topic.id)} compact />
        ))}
      </div>
    </section>
  );
}
