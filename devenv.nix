{pkgs, ...}: {
  # https://devenv.sh/packages/
  packages = [
    pkgs.git
    pkgs.hugo
    pkgs.go
    pkgs.python3
    pkgs.pre-commit
    # pkgs.nodejs_22
  ];

  # https://devenv.sh/git-hooks/
  git-hooks.hooks.shellcheck.enable = true;

  # git-hooks.hooks.eslint = {
  #   enable = true;
  #   name = "eslint";
  #   settings.exec = "npx eslint --fix";
  #   files.pattern = "\\.(js|mjs|cjs)$";
  #   enterHook = "if [ ! -d node_modules ]; then npm ci; fi";
  # };

  # git-hooks.hooks.prettier = {
  #   enable = true;
  #   name = "prettier";
  #   settings.exec = "npx prettier --write";
  #   files.pattern = "\\.(js|mjs|cjs|ts|json|css|html|md)$";
  # };

  # git-hooks.hooks.tsc = {
  #   enable = true;
  #   name = "tsc";
  #   settings.exec = "npx tsc --noEmit -p tsconfig.json";
  #   files.pattern = "\\.(ts|mts|cjs|mjs)$";
  #   pass_filenames = false; # type-check the whole project, not individual files
  # };

  # See full reference at https://devenv.sh/reference/options/
}
