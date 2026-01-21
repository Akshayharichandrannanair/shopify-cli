import {
  Page,
  Layout,
  LegacyCard,
  EmptyState,
  IndexTable,
  useIndexResourceState,
  Button,
  Spinner,
} from "@shopify/polaris";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { TitleBar } from "@shopify/app-bridge-react";

export default function HomePage() {
  const navigate = useNavigate();
  const [timers, setTimers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Helper to format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString() + " " + new Date(dateString).toLocaleTimeString();
  };

  const loadTimers = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/timers");
      if (response.ok) {
        const data = await response.json();
        setTimers(data);
      }
    } catch (error) {
      console.error("Error loading timers:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTimers();
  }, []);

  const resourceName = {
    singular: "timer",
    plural: "timers",
  };

  const { selectedResources, allResourcesSelected, handleSelectionChange } =
    useIndexResourceState(timers);

  // Row Markup
  const rowMarkup = timers.map(
    ({ _id, title, startDate, endDate, isActive, shopDomain }, index) => (
      <IndexTable.Row
        id={_id}
        key={_id}
        selected={selectedResources.includes(_id)}
        position={index}
      >
        <IndexTable.Cell>
          <Button variant="plain" onClick={() => navigate(`/edit-timer/${_id}`)}>
            {title}
          </Button>
        </IndexTable.Cell>
        <IndexTable.Cell>{isActive ? "Active" : "Inactive"}</IndexTable.Cell>
        <IndexTable.Cell>{formatDate(startDate)}</IndexTable.Cell>
        <IndexTable.Cell>{formatDate(endDate)}</IndexTable.Cell>
      </IndexTable.Row>
    )
  );

  return (
    <Page fullWidth>
      <TitleBar title="Countdown Timers">
        <button variant="primary" onClick={() => navigate("/new-timer")}>
          Create Timer
        </button>
      </TitleBar>
      <Layout>
        <Layout.Section>
          {loading ? (
            <div style={{ display: "flex", justifyContent: "center" }}>
              <Spinner size="large" />
            </div>
          ) : (
            <LegacyCard>
              {timers.length === 0 ? (
                <EmptyState
                  heading="Create your first countdown timer"
                  action={{
                    content: "Create Timer",
                    onAction: () => navigate("/new-timer"),
                  }}
                  image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                >
                  <p>Increase urgency and sales by adding a countdown timer to your products.</p>
                </EmptyState>
              ) : (
                <IndexTable
                  resourceName={resourceName}
                  itemCount={timers.length}
                  selectedItemsCount={
                    allResourcesSelected ? "All" : selectedResources.length
                  }
                  onSelectionChange={handleSelectionChange}
                  headings={[
                    { title: "Title" },
                    { title: "Status" },
                    { title: "Start Date" },
                    { title: "End Date" },
                  ]}
                  selectable={false}
                >
                  {rowMarkup}
                </IndexTable>
              )}
            </LegacyCard>
          )}
        </Layout.Section>
      </Layout>
    </Page>
  );
}
