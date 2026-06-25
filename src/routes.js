import React from "react";

const Dashboard = React.lazy(() => import("./views/dashboard/Dashboard"));
const profile = React.lazy(() => import("./views/profile/profile"));
const inventory = React.lazy(() => import("./views/inventory/inventory"));
const users = React.lazy(() => import("./views/users/users"));
const Sale = React.lazy(() => import("./views/Sale/sale"));
const customer = React.lazy(() => import("./views/customer/customer"));

const routes = [
  { path: "/", exact: true, name: "Home" },
  { path: "/dashboard", name: "Dashboard", element: Dashboard },
  { path: "/perfil", name: "Profile", element: profile },
  { path: "/inventory", name: "Inventory", element: inventory },
  { path: "/users", name: "Users", element: users },
  { path: "/sales", name: "Sale", element: Sale },
  { path: "/customer", name: "Customer", element: customer },
];

export default routes;
