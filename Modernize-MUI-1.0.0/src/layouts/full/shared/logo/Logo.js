import { Link } from "react-router-dom";
import { styled } from "@mui/material";
import Typography from "@mui/material/Typography";

const LinkStyled = styled(Link)(() => ({
  height: "80px",
  width: "200px",
  overflow: "hidden",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  textDecoration: "none",
  transition: "transform 0.3s ease-in-out",
  "&:hover": {
    transform: "scale(1.1)",
  },
}));

const Logo = () => {
  return (
    <LinkStyled to="/">
      <Typography
        variant="h3"
        component="div"
        sx={{
          fontWeight: "bold",
          letterSpacing: 1.5,
          color: "primary.main",
          display: "flex",
          alignItems: "center",
        }}
      >
        Vote
        <span
          style={{
            background: "linear-gradient(45deg, #f50057, #ff8e53)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            marginLeft: 6,
            fontSize: "1.2em",
            fontWeight: "bold",
          }}
        >
          Chain
        </span>
      </Typography>
    </LinkStyled>
  );
};

export default Logo;
