import EmptyState from "../../component/EmptyState";
import PageHeader from "../../component/layout/PageHeader";

const ManagementPage = ({ title, description, itemName }) => (
  <section>
    <PageHeader title={title} description={description} />
    <EmptyState
      title={`No ${itemName} records yet`}
      description="Records will appear here when the application data service is connected."
    />
  </section>
);

export default ManagementPage;
