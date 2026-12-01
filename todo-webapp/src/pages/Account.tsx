import type { ReactElement } from "react";
import { Card, CardContent, CardHeader, Grid, PageContent, PageTitle, Typography } from "@wso2/oxygen-ui";
import { useUserIdentity } from "../shell/useUserIdentity";

export function AccountPage(): ReactElement {
  const { name, email } = useUserIdentity();
  return (
    <PageContent>
      <PageTitle>
        <PageTitle.Header>Account</PageTitle.Header>
      </PageTitle>
      <Card variant="outlined">
        <CardHeader title="Account" />
        <CardContent>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant="overline">Name</Typography>
              <Typography variant="body2">{name}</Typography>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant="overline">Email</Typography>
              <Typography variant="body2">{email || "-"}</Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </PageContent>
  );
}
