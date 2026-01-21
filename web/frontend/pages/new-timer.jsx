import { useState, useCallback } from "react";
import {
    Page,
    LegacyCard,
    Form,
    FormLayout,
    TextField,
    Button,
    Select,
    Toast,
    Banner,
    Layout,
    PageActions,
} from "@shopify/polaris";
import { useNavigate } from "react-router-dom";
import { TitleBar } from "@shopify/app-bridge-react";

export default function NewTimer() {
    const navigate = useNavigate();

    const [formState, setFormState] = useState({
        title: "",
        description: "",
        startDate: "",
        endDate: "",
        displayOptions: {
            backgroundColor: "#000000",
            textColor: "#FFFFFF",
            fontSize: "16px",
            position: "top-bar",
        },
        urgencySettings: {
            notifyAtMinutes: "5",
            visualEffect: "pulse",
        },
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toastProps, setToastProps] = useState({ content: null });

    const handleFieldChange = (value, field) => {
        setFormState((prevState) => ({ ...prevState, [field]: value }));
    };

    const handleNestedChange = (value, category, field) => {
        setFormState((prevState) => ({
            ...prevState,
            [category]: { ...prevState[category], [field]: value },
        }));
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            const response = await fetch("/api/timers", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formState),
            });

            if (response.ok) {
                setToastProps({ content: "Timer created successfully" });
                navigate("/");
            } else {
                setToastProps({ content: "Failed to create timer", error: true });
            }
        } catch (error) {
            setToastProps({ content: "An error occurred", error: true });
        } finally {
            setIsSubmitting(false);
        }
    };

    const toastMarkup = toastProps.content && (
        <Toast
            content={toastProps.content}
            error={toastProps.error}
            onDismiss={() => setToastProps({ content: null })}
        />
    );

    return (
        <Page
            title="Create New Timer"
            backAction={{ content: "Dashboard", onAction: () => navigate("/") }}
        >
            <Layout>
                <Layout.Section>
                    <Form onSubmit={handleSubmit}>
                        <LegacyCard sectioned>
                            <FormLayout>
                                <TextField
                                    label="Title"
                                    value={formState.title}
                                    onChange={(value) => handleFieldChange(value, "title")}
                                    autoComplete="off"
                                    helpText="Internal name for your reference."
                                />
                                <TextField
                                    label="Description"
                                    value={formState.description}
                                    onChange={(value) => handleFieldChange(value, "description")}
                                    autoComplete="off"
                                    helpText="Text displayed alongside the timer on the storefront."
                                />

                                <FormLayout.Group>
                                    <TextField
                                        label="Start Date & Time"
                                        type="datetime-local"
                                        value={formState.startDate}
                                        onChange={(value) => handleFieldChange(value, "startDate")}
                                        autoComplete="off"
                                    />
                                    <TextField
                                        label="End Date & Time"
                                        type="datetime-local"
                                        value={formState.endDate}
                                        onChange={(value) => handleFieldChange(value, "endDate")}
                                        autoComplete="off"
                                    />
                                </FormLayout.Group>
                            </FormLayout>
                        </LegacyCard>

                        <LegacyCard title="Display Options" sectioned>
                            <FormLayout>
                                <FormLayout.Group>
                                    <div style={{ display: "flex", alignItems: "flex-end" }}>
                                        <div style={{ flexGrow: 1, marginRight: "10px" }}>
                                            <TextField
                                                label="Background Color"
                                                value={formState.displayOptions.backgroundColor}
                                                onChange={(value) =>
                                                    handleNestedChange(value, "displayOptions", "backgroundColor")
                                                }
                                                autoComplete="off"
                                            />
                                        </div>
                                        <div
                                            style={{
                                                width: "40px",
                                                height: "40px",
                                                borderRadius: "4px",
                                                overflow: "hidden",
                                                border: "1px solid #ccc",
                                                flexShrink: 0,
                                            }}
                                        >
                                            <input
                                                type="color"
                                                value={formState.displayOptions.backgroundColor}
                                                onChange={(e) =>
                                                    handleNestedChange(
                                                        e.target.value,
                                                        "displayOptions",
                                                        "backgroundColor"
                                                    )
                                                }
                                                style={{
                                                    width: "150%",
                                                    height: "150%",
                                                    margin: "-25%",
                                                    cursor: "pointer",
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div style={{ display: "flex", alignItems: "flex-end" }}>
                                        <div style={{ flexGrow: 1, marginRight: "10px" }}>
                                            <TextField
                                                label="Text Color"
                                                value={formState.displayOptions.textColor}
                                                onChange={(value) =>
                                                    handleNestedChange(value, "displayOptions", "textColor")
                                                }
                                                autoComplete="off"
                                            />
                                        </div>
                                        <div
                                            style={{
                                                width: "40px",
                                                height: "40px",
                                                borderRadius: "4px",
                                                overflow: "hidden",
                                                border: "1px solid #ccc",
                                                flexShrink: 0,
                                            }}
                                        >
                                            <input
                                                type="color"
                                                value={formState.displayOptions.textColor}
                                                onChange={(e) =>
                                                    handleNestedChange(
                                                        e.target.value,
                                                        "displayOptions",
                                                        "textColor"
                                                    )
                                                }
                                                style={{
                                                    width: "150%",
                                                    height: "150%",
                                                    margin: "-25%",
                                                    cursor: "pointer",
                                                }}
                                            />
                                        </div>
                                    </div>
                                </FormLayout.Group>
                                <FormLayout.Group>
                                    <TextField
                                        label="Font Size"
                                        value={formState.displayOptions.fontSize}
                                        onChange={(value) =>
                                            handleNestedChange(value, "displayOptions", "fontSize")
                                        }
                                        autoComplete="off"
                                    />
                                    <Select
                                        label="Position"
                                        options={[
                                            { label: "Top Bar", value: "top-bar" },
                                            { label: "Product Page", value: "product-page" },
                                        ]}
                                        value={formState.displayOptions.position}
                                        onChange={(value) =>
                                            handleNestedChange(value, "displayOptions", "position")
                                        }
                                    />
                                </FormLayout.Group>
                            </FormLayout>
                        </LegacyCard>

                        <LegacyCard title="Urgency Settings" sectioned>
                            <FormLayout>
                                <TextField
                                    label="Notify At (Minutes before expiry)"
                                    type="number"
                                    value={formState.urgencySettings.notifyAtMinutes}
                                    onChange={(value) =>
                                        handleNestedChange(value, "urgencySettings", "notifyAtMinutes")
                                    }
                                    autoComplete="off"
                                />
                                <Select
                                    label="Visual Effect"
                                    options={[
                                        { label: "Pulse", value: "pulse" },
                                        { label: "None", value: "none" },
                                    ]}
                                    value={formState.urgencySettings.visualEffect}
                                    onChange={(value) =>
                                        handleNestedChange(value, "urgencySettings", "visualEffect")
                                    }
                                />
                            </FormLayout>
                        </LegacyCard>

                        <PageActions
                            primaryAction={{
                                content: "Save Timer",
                                onAction: handleSubmit,
                                loading: isSubmitting,
                            }}
                            secondaryActions={[
                                {
                                    content: "Cancel",
                                    onAction: () => navigate("/"),
                                },
                            ]}
                        />
                    </Form>
                </Layout.Section>
            </Layout>
            {toastMarkup}
        </Page>
    );
}
