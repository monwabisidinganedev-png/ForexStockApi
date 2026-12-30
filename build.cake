using System;
using Cake.Core.IO;

var target = Argument("target", "Verify");
var configuration = Argument("configuration", "Release");
var webDirectory = MakeAbsolute(Directory("./web"));
var isWindows = Environment.OSVersion.Platform == PlatformID.Win32NT;

void RunNpm(params string[] arguments)
{
    var processArguments = new ProcessArgumentBuilder();
    var executable = "npm";

    if (isWindows)
    {
        executable = "cmd.exe";
        processArguments.Append("/c").Append("npm.cmd");
    }

    foreach (var argument in arguments)
    {
        processArguments.Append(argument);
    }

    var exitCode = StartProcess(executable, new ProcessSettings
    {
        Arguments = processArguments,
        WorkingDirectory = webDirectory
    });

    if (exitCode != 0)
    {
        throw new Exception($"npm {string.Join(" ", arguments)} failed with exit code {exitCode}.");
    }
}

Task("Backend-Test")
    .Does(() =>
    {
        DotNetTest("./server/ForexStockApi.sln", new DotNetTestSettings
        {
            Configuration = configuration
        });
    });

Task("Frontend-Verify")
    .Does(() =>
    {
        RunNpm("ci");
        RunNpm("run", "build");
    });

Task("Verify")
    .IsDependentOn("Backend-Test")
    .IsDependentOn("Frontend-Verify");

RunTarget(target);
