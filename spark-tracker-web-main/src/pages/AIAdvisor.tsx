import AIChat from "@/components/AIChat";

const AIAdvisor = () => {
  return (
    <div className="min-h-screen bg-gradient-bg">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">AI Energy Advisor</h1>
          <p className="text-muted-foreground">
            Get intelligent recommendations for optimizing your electricity usage and reducing costs
          </p>
        </div>

        <AIChat />

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-card p-6 rounded-lg border border-border shadow-sm">
            <h3 className="font-semibold text-foreground mb-2">💡 Smart Analysis</h3>
            <p className="text-sm text-muted-foreground">
              AI analyzes your usage patterns to identify peak consumption times and opportunities for savings
            </p>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border shadow-sm">
            <h3 className="font-semibold text-foreground mb-2">⏰ Optimal Scheduling</h3>
            <p className="text-sm text-muted-foreground">
              Get recommendations for the best times to run appliances, cook meals, and perform high-energy tasks
            </p>
          </div>
          <div className="bg-card p-6 rounded-lg border border-border shadow-sm">
            <h3 className="font-semibold text-foreground mb-2">💰 Cost Savings</h3>
            <p className="text-sm text-muted-foreground">
              Receive personalized strategies to reduce your electricity bills based on your consumption data
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAdvisor;
