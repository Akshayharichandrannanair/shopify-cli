import { useState, useCallback, useEffect } from "react";
import { useParams } from "react-router-dom";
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
    Spinner,
    SkeletonPage
} from "@shopify/polaris";
import { useNavigate } from "react-router-dom";

export default function EditTimer() {
    const { id } = useParams();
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

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [toastProps, setToastProps] = useState({ content: null });

    // Helper to convert DB date to datetime-local input format
    const toDateTimeLocal = (dateString) => {
        if (!dateString) return "";
        const date = new Date(dateString);
        const offsetByMinutes = date.getTimezoneOffset();
        const localDate = new Date(date.getTime() - offsetByMinutes * 60000);
        return localDate.toISOString().slice(0, 16);
    };

    const loadTimer = useCallback(async () => {
        try {
            const res = await fetch("/api/timers");
            const timers = await res.json();
            const timer = timers.find(t => t._id === id);

            if (timer) {
                setFormState({
                    ...timer,
                    startDate: toDateTimeLocal(timer.startDate),
                    endDate: toDateTimeLocal(timer.endDate),
                    // Ensure nested objects are merged correctly if missing
                    displayOptions: { ...formState.displayOptions, ...timer.displayOptions },
                    urgencySettings: { ...formState.urgencySettings, ...timer.urgencySettings },
                });
            } else {
                setToastProps({ content: "Timer not found", error: true });
            }
        } catch (error) {
            console.error("Error loading timer:", error);
            setToastProps({ content: "Failed to load timer", error: true });
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadTimer();
    }, [loadTimer]);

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
            const response = await fetch(`/api/timers/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formState),
            });

            if (response.ok) {
                setToastProps({ content: "Timer updated successfully" });
                navigate("/");
            } else {
                setToastProps({ content: "Failed to update timer", error: true });
            }
        } catch (error) {
            setToastProps({ content: "An error occurred", error: true });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this timer?")) return;
        setIsDeleting(true);
        try {
            const response = await fetch(`/api/timers/${id}`, {
                method: "DELETE",
            });

            if (response.ok) {
                setToastProps({ content: "Timer deleted successfully" });
                navigate("/");
            } else {
                setToastProps({ content: "Failed to delete timer", error: true });
            }
        } catch (error) {
            setToastProps({ content: "An error occurred", error: true });
        } finally {
            setIsDeleting(false);
        }
    };

    const toastMarkup = toastProps.content && (
        <Toast
            content={toastProps.content}
            error={toastProps.error}
            onDismiss={() => setToastProps({ content: null })}
        />
    );

    if (isLoading) {
        return (
            <SkeletonPage title="Edit Timer">
                <Layout>
                    <Layout.Section>
                        <LegacyCard sectioned><Spinner /></LegacyCard>
                    </Layout.Section>
                </Layout>
            </SkeletonPage>
        );
    }

    return (
        <Page
            title="Edit Timer"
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
                                />
                                <TextField
                                    label="Description"
                                    value={formState.description}
                                    onChange={(value) => handleFieldChange(value, "description")}
                                    autoComplete="off"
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
                                content: "Save Changes",
                                onAction: handleSubmit,
                                loading: isSubmitting,
                            }}
                            secondaryActions={[
                                {
                                    content: "Delete Timer",
                                    onAction: handleDelete,
                                    destructive: true,
                                    loading: isDeleting,
                                },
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
