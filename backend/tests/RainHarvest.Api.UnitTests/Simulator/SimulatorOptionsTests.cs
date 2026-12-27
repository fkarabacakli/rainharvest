using RainHarvest.DeviceSimulator;

namespace RainHarvest.Api.UnitTests.Simulator;

public sealed class SimulatorOptionsTests
{
    [Theory]
    [InlineData("flaky", "flaky", "flaky")]
    [InlineData("normal,drought", "normal", "drought")]
    public void One_scenario_applies_to_all_devices_and_a_list_to_each_in_order(string scenarios, string first, string second)
    {
        var options = SimulatorOptions.Parse(["--devices", "node1,node2", "--scenario", scenarios]);

        Assert.Equal((first, second), (options.ScenarioOf(0).Name, options.ScenarioOf(1).Name));
    }

    [Theory]
    [InlineData("rain")]
    [InlineData("normal,rain")]
    [InlineData("normal,drought,flaky")]
    [InlineData(",")]
    public void Unknown_names_and_a_list_of_the_wrong_length_are_refused(string scenarios) =>
        Assert.Throws<ArgumentException>(() => SimulatorOptions.Parse(["--devices", "node1,node2", "--scenario", scenarios]));
}
