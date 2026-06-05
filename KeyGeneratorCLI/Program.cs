using System;
using WiseEyeKeygen;

if (args.Length != 1)
{
    Console.Error.WriteLine("Usage: KeyGeneratorCLI <serialNumber>");
    Environment.Exit(1);
}

try
{
    string key = KeyGenerator.Generate(args[0]);
    Console.WriteLine(key);
}
catch (Exception ex)
{
    Console.Error.WriteLine($"Error: {ex.Message}");
    Environment.Exit(1);
}
