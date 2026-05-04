export default function CommentsList({ comments }) {

  return (
    <div className="space-y-4">
      {comments?.map((comment) => (
        <div key={comment?.id} className="p-3 bg-default-50 rounded-lg border border-default-100">
          <p className="text-base text-foreground/80 leading-relaxed">
            "{comment?.comment}"
          </p>
        </div>
      ))}
    </div>
  );
}
