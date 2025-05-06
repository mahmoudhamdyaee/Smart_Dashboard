"use client";
import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { signIn } from "next-auth/react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { cn } from "@/lib/utils";
import { SiteLogo } from "@/components/svg";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";

const schema = z.object({
  phone: z
    .string()
    .regex(/^\d+$/, { message: "Phone number must only contain digits." }),
  password: z
    .string()
    .min(4, { message: "Password must be at least 4 characters." }),
});
import { useMediaQuery } from "@/hooks/use-media-query";

const LogInForm = ({ locale }) => {
  const [isPending, startTransition] = React.useTransition();
  const [passwordType, setPasswordType] = React.useState("password");
  const isDesktop2xl = useMediaQuery("(max-width: 1530px)");

  const togglePasswordType = () => {
    if (passwordType === "text") {
      setPasswordType("password");
    } else if (passwordType === "password") {
      setPasswordType("text");
    }
  };
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    mode: "all",
    defaultValues: {
      phone: "",
      password: "",
    },
  });
  const router = useRouter();

  const onSubmit = (data) => {
    startTransition(async () => {
      let response = await signIn("credentials", {
        phone: data.phone,
        password: data.password,
        redirect: false,
      });
      if (response?.ok) {
        toast.success("Login Successful");
        reset();
        // router.push(`/${locale}/show-students`);
        router.push(`/${locale}`);
      } else if (response?.error) {
        toast.error("Login Failed");
      }
    });
  };

  return (
    <div className="w-full py-10">
      <SiteLogo className="h-14 w-14 2xl:w-10 2xl:h-10 text-primary" />
      <div className="2xl:mt-8 mt-6 2xl:text-3xl text-2xl font-bold text-default-900">
        Hello Boss 👋
      </div>
      <div className="2xl:text-lg text-base text-default-600 2xl:mt-2 leading-6">
        Enter Your Information.
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 2xl:mt-7">
        <div>
          <Label htmlFor="phone" className="mb-2 font-medium text-default-600">
            Enter Your Phone Number
          </Label>
          <Input
            disabled={isPending}
            {...register("phone")}
            type="text"
            id="phone"
            className={cn("", {
              "border-destructive": errors.phone,
            })}
            size={!isDesktop2xl ? "xl" : "lg"}
          />
        </div>
        {errors.phone && (
          <div className="text-destructive mt-2">{errors.phone.message}</div>
        )}

        <div className="mt-3.5 mb-8">
          <Label
            htmlFor="password"
            className="mb-2 font-medium text-default-600"
          >
            Password
          </Label>
          <div className="relative">
            <Input
              disabled={isPending}
              {...register("password")}
              type={passwordType}
              id="password"
              className="peer "
              size={!isDesktop2xl ? "xl" : "lg"}
              placeholder=" "
            />

            <div
              className="absolute top-1/2 -translate-y-1/2 ltr:right-4 rtl:left-4 cursor-pointer"
              onClick={togglePasswordType}
            >
              {passwordType === "password" ? (
                <Icon
                  icon="heroicons:eye"
                  className="w-5 h-5 text-default-400"
                />
              ) : (
                <Icon
                  icon="heroicons:eye-slash"
                  className="w-5 h-5 text-default-400"
                />
              )}
            </div>
          </div>
        </div>
        {errors.password && (
          <div className=" text-destructive mt-2">
            {errors.password.message}
          </div>
        )}
        <div className="flex justify-center w-full">
          <Button
            className="w-[50%]"
            disabled={isPending}
            size={!isDesktop2xl ? "lg" : "md"}
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isPending ? "Loading..." : "Sign In"}
          </Button>
        </div>
      </form>
      <ToastContainer />
    </div>
  );
};

export default LogInForm;
