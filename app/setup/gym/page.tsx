"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "@tanstack/react-form";
import { AuthCard } from "@/components/auth-card";
import { Field, FieldLabel, FieldError, FieldGroup, FieldSeparator } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { gymSetupSchema, type GymSetupInput } from "@/schemas/gym";

const DAYS = [
  { key: "mon", label: "Monday" },
  { key: "tue", label: "Tuesday" },
  { key: "wed", label: "Wednesday" },
  { key: "thu", label: "Thursday" },
  { key: "fri", label: "Friday" },
  { key: "sat", label: "Saturday" },
  { key: "sun", label: "Sunday" },
] as const;

export default function SetupGymPage() {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const defaultValues: GymSetupInput = {
    name: "",
    contactEmail: undefined,
    contactPhone: undefined,
    branch: {
      address: "",
      phone: undefined,
      openingHours: {
        mon: { open: "", close: "", closed: false },
        tue: { open: "", close: "", closed: false },
        wed: { open: "", close: "", closed: false },
        thu: { open: "", close: "", closed: false },
        fri: { open: "", close: "", closed: false },
        sat: { open: "", close: "", closed: false },
        sun: { open: "", close: "", closed: false },
      },
    },
  };

  const form = useForm({
    defaultValues,
    validators: { onSubmit: gymSetupSchema },
    onSubmit: async ({ value }) => {
      setSubmitError(null);
      const response = await fetch("/api/v1/gym", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(value),
      });
      if (!response.ok) {
        const body = await response.json();
        setSubmitError(body.error ?? "Something went wrong.");
        return;
      }
      router.push("/");
    },
  });

  return (
    <AuthCard
      title="Set up your gym"
      description="Tell us about your gym and its first location. You can add more branches later."
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
      >
        <FieldGroup>
          <form.Field name="name">
            {(field) => (
              <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                <FieldLabel htmlFor={field.name}>Gym name</FieldLabel>
                <Input
                  id={field.name}
                  value={field.state.value}
                  aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
                {field.state.meta.isTouched && !field.state.meta.isValid && (
                  <FieldError errors={field.state.meta.errors} />
                )}
              </Field>
            )}
          </form.Field>

          <form.Field name="contactEmail">
            {(field) => (
              <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                <FieldLabel htmlFor={field.name}>Contact email (optional)</FieldLabel>
                <Input
                  id={field.name}
                  type="email"
                  value={field.state.value ?? ""}
                  aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value === "" ? undefined : e.target.value)}
                />
                {field.state.meta.isTouched && !field.state.meta.isValid && (
                  <FieldError errors={field.state.meta.errors} />
                )}
              </Field>
            )}
          </form.Field>

          <form.Field name="contactPhone">
            {(field) => (
              <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                <FieldLabel htmlFor={field.name}>Contact phone (optional)</FieldLabel>
                <Input
                  id={field.name}
                  value={field.state.value ?? ""}
                  aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value === "" ? undefined : e.target.value)}
                />
                {field.state.meta.isTouched && !field.state.meta.isValid && (
                  <FieldError errors={field.state.meta.errors} />
                )}
              </Field>
            )}
          </form.Field>

          <FieldSeparator>First location</FieldSeparator>

          <form.Field name="branch.address">
            {(field) => (
              <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                <FieldLabel htmlFor={field.name}>Location</FieldLabel>
                <Input
                  id={field.name}
                  value={field.state.value}
                  aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
                {field.state.meta.isTouched && !field.state.meta.isValid && (
                  <FieldError errors={field.state.meta.errors} />
                )}
              </Field>
            )}
          </form.Field>

          <form.Field name="branch.phone">
            {(field) => (
              <Field data-invalid={field.state.meta.isTouched && !field.state.meta.isValid}>
                <FieldLabel htmlFor={field.name}>Branch phone (optional)</FieldLabel>
                <Input
                  id={field.name}
                  value={field.state.value ?? ""}
                  aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value === "" ? undefined : e.target.value)}
                />
                {field.state.meta.isTouched && !field.state.meta.isValid && (
                  <FieldError errors={field.state.meta.errors} />
                )}
              </Field>
            )}
          </form.Field>

          <FieldSeparator>Opening hours (optional)</FieldSeparator>

          <div className="flex flex-col gap-3">
            {DAYS.map((day) => (
              <div key={day.key} className="flex items-center gap-3">
                <span className="w-24 shrink-0 text-sm">{day.label}</span>

                <form.Field name={`branch.openingHours.${day.key}.closed`}>
                  {(field) => (
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id={`${day.key}-closed`}
                        checked={field.state.value}
                        onCheckedChange={(checked) => field.handleChange(checked === true)}
                      />
                      <FieldLabel htmlFor={`${day.key}-closed`} className="text-xs text-muted-foreground">
                        Closed
                      </FieldLabel>
                    </div>
                  )}
                </form.Field>

                <form.Subscribe selector={(state) => state.values.branch.openingHours?.[day.key].closed ?? false}>
                  {(closed) => (
                    <>
                      <form.Field name={`branch.openingHours.${day.key}.open`}>
                        {(field) => (
                          <Input
                            type="time"
                            disabled={closed}
                            value={field.state.value}
                            onChange={(e) => field.handleChange(e.target.value)}
                          />
                        )}
                      </form.Field>
                      <span className="text-xs text-muted-foreground">to</span>
                      <form.Field name={`branch.openingHours.${day.key}.close`}>
                        {(field) => (
                          <Input
                            type="time"
                            disabled={closed}
                            value={field.state.value}
                            onChange={(e) => field.handleChange(e.target.value)}
                          />
                        )}
                      </form.Field>
                    </>
                  )}
                </form.Subscribe>
              </div>
            ))}
          </div>

          {submitError && <FieldError>{submitError}</FieldError>}

          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button type="submit" disabled={isSubmitting} className="w-full">
                Finish setup
              </Button>
            )}
          </form.Subscribe>
        </FieldGroup>
      </form>
    </AuthCard>
  );
}
