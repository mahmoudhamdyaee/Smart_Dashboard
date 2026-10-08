"use client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useForm, Controller } from "react-hook-form";
import { CircularProgress } from "@/components/ui/progress";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { usePlatformControlHook } from "./hooks/usePlatformControlHook";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Can from "@/components/auth/Can";
import { permissions } from "@/src/permissions/permissions";
import Select from "react-select";
import { useTheme } from "next-themes";
import { useRouter, usePathname, useParams } from "next/navigation";
import flag1 from "@/public/images/all-img/flag-1.png";
import flag3 from "@/public/images/all-img/flag-3.png";
import { useThemeStore } from "@/store";

export default function Settings() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    reset,
    watch,
    control,
  } = useForm();
  const t = useTranslations();

  const [term, setTerm] = useState(null);
  const { theme, setTheme } = useTheme();

  const { data, EditData, loading } = usePlatformControlHook();

  const onSubmit = (values) => {
    // console.log("This is data", values);
    EditData(values);
  };
  // console.log("this is data ", data);
  useEffect(() => {
    reset({
      term: data?.term,
      language: data?.language,
      theme: data?.theme,
    });
  }, [data]);

  // Smart
  const TermOptions = [
    { value: "1", label: t("PlatformControl.options.termOne") },
    { value: "2", label: t("PlatformControl.options.termTwo") },
  ];

  const LanguageOptions = [
    { value: "ar", label: t("PlatformControl.options.arabic") },
    { value: "en", label: t("PlatformControl.options.english") },
  ];
  const ThemeOptions = [
    { value: "light", label: t("PlatformControl.options.light") },
    { value: "dark", label: t("PlatformControl.options.dark") },
  ];

  const router = useRouter();
  const pathname = usePathname();
  const { id } = useParams();

  /* Dashboard Language Selection */

  const { isRtl, setRtl } = useThemeStore();
  const languages = [
    { name: "en", label: t("Dashboard.options.english") },
    { name: "ar", label: t("Dashboard.options.arabic") },
  ];

  // Find the currently active language based on the URL
  const foundLang = languages.find((lang) => pathname.includes(lang.name));

  // Local state for selected language (same logic as original component)
  const [selectedLanguage, setSelectedLanguage] = useState(
    foundLang ?? languages[0]
  );

  // Handle language selection just like the original component
  const handleSelectedLanguage = (langName) => {
    // Update local state
    setSelectedLanguage({
      ...selectedLanguage,
      name: langName,
      label:
        langName === "en"
          ? t("Dashboard.options.english")
          : t("Dashboard.options.arabic"),
    });

    // Update direction (RTL or LTR) globally
    setRtl(langName === "ar");

    // Same route push logic
    if (pathname === "/en" || pathname === "/ar") {
      router.push(`/${langName}`);
    } else {
      router.push(
        `/${langName}/${pathname.split("/")[2]}${id ? `/${id}` : ""}${
          pathname.split("/")[4] ? `/${pathname.split("/")[4]}` : ""
        }`
      );
    }
  };
  return (
    <>
      <section className="py-6">
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("DashboardControl.title")}
        </div>

        <div className="form_container w-[90%] md:w-[50%]  mx-auto ">
          <div className="grid grid-cols- gap-6">
            {/* Dashboard Language Selection */}
            <div className="col-span-2 flex flex-col gap-2">
              <Label
                htmlFor="dashboard-language"
                className="text-default-800 text-sm"
              >
                {t("Dashboard.language")}
              </Label>
              <Select
                id="dashboard-language"
                // Convert original array into react-select options
                options={languages.map((lang) => ({
                  value: lang.name,
                  label: lang.label,
                }))}
                className="react-select"
                classNamePrefix="select"
                // When changing, call the same handleSelected logic
                onChange={(selectedOption) => {
                  handleSelectedLanguage(
                    selectedOption ? selectedOption.value : "en"
                  );
                }}
                // Display the current language in the dropdown
                value={{
                  value: selectedLanguage.name,
                  label: selectedLanguage.label,
                }}
              />
            </div>

            {/* Dashboard Theme Selection */}
            <div className="col-span-2 flex flex-col gap-2">
              <Label
                htmlFor="dashboard-theme"
                className="text-default-800 text-sm"
              >
                {t("Dashboard.theme")}
              </Label>
              <Select
                id="dashboard-theme"
                options={[
                  { value: "light", label: t("Dashboard.options.light") },
                  { value: "dark", label: t("Dashboard.options.dark") },
                ]}
                className="react-select"
                classNamePrefix="select"
                onChange={(selectedOption) => {
                  const newTheme = selectedOption
                    ? selectedOption.value
                    : "light";
                  setTheme(newTheme);
                }}
                value={
                  [
                    { value: "light", label: t("Dashboard.options.light") },
                    { value: "dark", label: t("Dashboard.options.dark") },
                  ].find((option) => option.value === theme) || null
                }
              />
            </div>
          </div>
        </div>
      </section>
      <section className="py-6">
        <div className="text-2xl font-medium text-default-800 py-8">
          {t("PlatformControl.title")}
        </div>

        <div className="form_container w-[90%] md:w-[50%] mx-auto min-h-[50vh]">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols- gap-6">
              {/* Term */}
              <div className="col-span-2 flex flex-col gap-2">
                <Label
                  htmlFor="term"
                  className={`${
                    errors["term"]?.type === "required" && "text-red-600"
                  }`}
                >
                  {t("PlatformControl.EditPlatformControl.termSelectKey")}{" "}
                  {errors["term"]?.type === "required" && "*"}
                </Label>
                <Controller
                  control={control}
                  name="term"
                  rules={{ required: true }}
                  render={({ field: { onChange, value, ref } }) => (
                    <Select
                      inputRef={ref}
                      options={TermOptions}
                      className="react-select"
                      classNamePrefix="select"
                      onChange={(selectedOption) => {
                        onChange(selectedOption ? selectedOption.value : null);
                        setTerm(selectedOption ? selectedOption.value : null);
                      }}
                      value={
                        TermOptions.find((option) => option.value === value) ||
                        null
                      }
                    />
                  )}
                />
              </div>

              {/* Language */}
              <div className="col-span-2 flex flex-col gap-2">
                <Label
                  htmlFor="language"
                  className={`${
                    errors["language"]?.type === "required" && "text-red-600"
                  }`}
                >
                  {t("PlatformControl.EditPlatformControl.languageSelectKey")}{" "}
                  {errors["language"]?.type === "required" && "*"}
                </Label>
                <Controller
                  control={control}
                  name="language"
                  rules={{ required: true }}
                  render={({ field: { onChange, value, ref } }) => (
                    <Select
                      inputRef={ref}
                      options={LanguageOptions}
                      className="react-select"
                      classNamePrefix="select"
                      onChange={(selectedOption) => {
                        onChange(selectedOption ? selectedOption.value : null);
                        SetLang(selectedOption ? selectedOption.value : null);
                      }}
                      value={
                        LanguageOptions.find(
                          (option) => option.value === value
                        ) || null
                      }
                    />
                  )}
                />
              </div>

              {/* Theme */}
              <div className="col-span-2 flex flex-col gap-2">
                <Label
                  htmlFor="theme"
                  className={`${
                    errors["theme"]?.type === "required" && "text-red-600"
                  }`}
                >
                  {t("PlatformControl.EditPlatformControl.themeSelectKey")}{" "}
                  {errors["theme"]?.type === "required" && "*"}
                </Label>
                <Controller
                  control={control}
                  name="theme"
                  rules={{ required: true }}
                  render={({ field: { onChange, value, ref } }) => (
                    <Select
                      inputRef={ref}
                      options={ThemeOptions}
                      className="react-select"
                      classNamePrefix="select"
                      onChange={(selectedOption) => {
                        onChange(selectedOption ? selectedOption.value : null);
                        setTheme(selectedOption ? selectedOption.value : null);
                      }}
                      value={
                        ThemeOptions.find((option) => option.value === value) ||
                        null
                      }
                    />
                  )}
                />
              </div>

              <div className="col-span-2">
                <Can permission={permissions.settings.update}>
                  <Button type="submit" className="min-w-[115px]">
                    {loading ? (
                      <div>
                        <CircularProgress
                          value="50"
                          color="dark"
                          loading
                          size="xs"
                          className="w-8 h-8"
                        />
                      </div>
                    ) : (
                      t("PlatformControl.update.title")
                    )}
                  </Button>
                </Can>
              </div>
            </div>
          </form>
        </div>
        <ToastContainer />
      </section>
    </>
  );
}
