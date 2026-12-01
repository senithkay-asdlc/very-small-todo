import type { ReactElement } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { AppShell as OxygenAppShell, ColorSchemeToggle, Divider, Footer, Header, Sidebar, UserMenu } from "@wso2/oxygen-ui";
import { ListTodo, User } from "@wso2/oxygen-ui-icons-react";
import { Can, heldRoles } from "../authz/gates";
import { SCREEN_ROUTES } from "../authz/screens";
import { signOut } from "../authz/session";
import { APP_NAME } from "../appName";
import { useUserIdentity } from "./useUserIdentity";
import { useNavigate } from "react-router-dom";

export function AppShell(): ReactElement {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { name, email } = useUserIdentity();
  const rail = SCREEN_ROUTES.filter((s) => !s.public);
  const active = rail.find((s) => pathname.startsWith(s.path))?.key ?? "";
  const role = heldRoles()[0];

  return (
    <OxygenAppShell>
      <OxygenAppShell.Navbar>
        <Header>
          <Header.Toggle />
          <Header.Brand>
            <Header.BrandTitle>{APP_NAME}</Header.BrandTitle>
          </Header.Brand>
          <Header.Spacer />
          <Header.Actions>
            <ColorSchemeToggle />
            <Divider orientation="vertical" flexItem sx={{ mx: 2 }} />
            <UserMenu>
              <UserMenu.Trigger name={name || "Account"} />
              <UserMenu.Header name={name || "Account"} email={email} role={role} />
              <UserMenu.Item icon={<User />} label="Account" onClick={() => navigate("/account")} />
              <UserMenu.Divider />
              <UserMenu.Logout onClick={() => void signOut()} />
            </UserMenu>
          </Header.Actions>
        </Header>
      </OxygenAppShell.Navbar>

      <OxygenAppShell.Sidebar>
        <Sidebar activeItem={active}>
          <Sidebar.Nav>
            <Sidebar.Category>
              {rail.map((screen) =>
                screen.loads === null ? null : (
                  <Can key={screen.key} op={screen.loads}>
                    <Sidebar.Item id={screen.key} link={<Link to={screen.path} />}>
                      <Sidebar.ItemIcon>
                        <ListTodo />
                      </Sidebar.ItemIcon>
                      <Sidebar.ItemLabel>{screen.label}</Sidebar.ItemLabel>
                    </Sidebar.Item>
                  </Can>
                ),
              )}
            </Sidebar.Category>
          </Sidebar.Nav>
        </Sidebar>
      </OxygenAppShell.Sidebar>

      <OxygenAppShell.Main>
        <Outlet />
      </OxygenAppShell.Main>

      <OxygenAppShell.Footer>
        <Footer>
          <Footer.Copyright>{APP_NAME}</Footer.Copyright>
        </Footer>
      </OxygenAppShell.Footer>
    </OxygenAppShell>
  );
}
