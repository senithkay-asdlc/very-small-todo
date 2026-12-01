import type { ReactElement } from "react";
import { Card, CardContent, PageContent, PageTitle, Typography } from "@wso2/oxygen-ui";

// Foundation placeholder: the todo list, add form, edit, done toggle and delete
// arrive with the F1 items.
export function TodosPage(): ReactElement {
  return (
    <PageContent>
      <PageTitle>
        <PageTitle.Header>My todos</PageTitle.Header>
      </PageTitle>
      <Card variant="outlined">
        <CardContent>
          <Typography variant="body2" color="text.secondary">
            Your todos will appear here.
          </Typography>
        </CardContent>
      </Card>
    </PageContent>
  );
}
