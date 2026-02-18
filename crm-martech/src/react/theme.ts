import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
    shape: { borderRadius: 14 },
    typography: {
        fontFamily: [
            "Inter",
            "system-ui",
            "-apple-system",
            "Segoe UI",
            "Roboto",
            "Arial",
            "sans-serif",
        ].join(","),
        h5: { fontWeight: 800 },
    },
    components: {
        MuiPaper: {
            styleOverrides: {
                root: { borderRadius: 14 },
            },
            defaultProps: {
                elevation: 0,
            },
        },
        MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: { root: { borderRadius: 12, textTransform: "none", fontWeight: 700 } },
        },
        MuiChip: {
            styleOverrides: { root: { borderRadius: 999 } },
        },
    },
});
